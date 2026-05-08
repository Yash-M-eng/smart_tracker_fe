import type { SyncAction } from "./types";
import { offlineQueue } from "./queue";
import { isOnline } from "./network";
import { syncActionsBatch } from "./sync.api";
import { idMap } from "./idMap";
import { storage } from "../storage/mmkv";
import { storageKeys } from "../storage/keys";
import type { Task } from "../tasks/tasks.store";
import type { Habit } from "../utils/habitUtils";

export interface FlushResult {
  processed: number;
  failed: number;
  remaining: number;
}

export async function flushOfflineQueue(params: {
  execute: (action: SyncAction) => Promise<void>;
}): Promise<FlushResult> {
  const online = await isOnline();
  if (!online) {
    return {
      processed: 0,
      failed: 0,
      remaining: offlineQueue.list().length,
    };
  }

  const queue = offlineQueue.list();
  if (queue.length === 0) {
    return { processed: 0, failed: 0, remaining: 0 };
  }

  // Prefer batching to reduce network chatter and match server 3's /api/sync design.
  try {
    const res = await syncActionsBatch(queue);
    const resultsByKey = new Map<string, { status: string }>();
    for (const r of res.results) {
      // Index by both localId and serverId (creates return both).
      if (r.localId) resultsByKey.set(String(r.localId), { status: r.status });
      if (r.serverId) resultsByKey.set(String(r.serverId), { status: r.status });
    }

    // Reconcile localId -> serverId for creates
    const mappingsToDelete: Array<{ entity: "task" | "habit"; localId: string }> = [];
    for (const r of res.results) {
      if (r.status !== "success") continue;
      if (r.entity === "task" && r.action === "create" && r.localId && r.serverId) {
        idMap.setMapping("task", r.localId, String(r.serverId));
        const raw = storage.getString(storageKeys.tasks);
        if (raw) {
          try {
            const tasks = JSON.parse(raw) as Task[];
            const next = tasks.map((t) => (t.id === r.localId ? { ...t, id: String(r.serverId) } : t));
            storage.setString(storageKeys.tasks, JSON.stringify(next));
            mappingsToDelete.push({ entity: "task", localId: r.localId });
          } catch {
            // ignore
          }
        }
      }
      if (r.entity === "habit" && r.action === "create" && r.localId && r.serverId) {
        idMap.setMapping("habit", r.localId, String(r.serverId));
        const raw = storage.getString(storageKeys.habits);
        if (raw) {
          try {
            const habits = JSON.parse(raw) as Habit[];
            const next = habits.map((h) => (h.id === r.localId ? { ...h, id: String(r.serverId) } : h));
            storage.setString(storageKeys.habits, JSON.stringify(next));
            mappingsToDelete.push({ entity: "habit", localId: r.localId });
          } catch {
            // ignore
          }
        }
      }
    }

    const remaining: SyncAction[] = [];
    let processed = 0;
    let failed = 0;

    for (const action of queue) {
      const key = action.type === "create" ? action.payload.id : action.payload.id;

      const result = resultsByKey.get(key);
      if (result?.status === "success") {
        processed += 1;
      } else {
        failed += 1;
        remaining.push({ ...action, attempts: action.attempts + 1 });
      }
    }

 
    const rewritten = remaining.map((a) => {
      if (a.entity === "task") {
        if (a.type === "create") return a;
        return { ...a, payload: { ...(a.payload as any), id: idMap.resolve("task", (a.payload as any).id) } } as SyncAction;
      }
      if (a.type === "create") return a;
      return { ...a, payload: { ...(a.payload as any), id: idMap.resolve("habit", (a.payload as any).id) } } as SyncAction;
    });

    offlineQueue.replaceAll(rewritten);
    // Now that queued actions are rewritten, drop the temporary mappings.
    for (const m of mappingsToDelete) {
      idMap.deleteMapping(m.entity, m.localId);
    }
    return { processed, failed, remaining: rewritten.length };
  } catch {
  }

  const remaining: SyncAction[] = [];
  let processed = 0;
  let failed = 0;

  for (const action of queue) {
    try {
      await params.execute(action);
      processed += 1;
    } catch {
      failed += 1;
      remaining.push({ ...action, attempts: action.attempts + 1 });
    }
  }

  offlineQueue.replaceAll(remaining);
  return { processed, failed, remaining: remaining.length };
}
