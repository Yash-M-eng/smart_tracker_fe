import type { SyncAction } from "./types";
import { offlineQueue } from "./queue";
import { isOnline } from "./network";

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
