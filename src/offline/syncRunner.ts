import NetInfo, { type NetInfoState } from "@react-native-community/netinfo";
import { useSyncExternalStore } from "react";
import { flushOfflineQueue, type FlushResult } from "./processor";
import { executeSyncAction } from "./handlers";
import { offlineQueue } from "./queue";
import { storage } from "../storage/mmkv";
import { storageKeys } from "../storage/keys";
import { getTasks } from "../tasks/tasks.api";
import { getHabits } from "../habits/habits.api";

type Status = "idle" | "syncing";

class SyncRunner {
  private status: Status = "idle";
  private inFlight = false;
  private pendingTrigger = false;
  private unsubscribeNetInfo: (() => void) | null = null;
  private wasOnline: boolean | null = null;
  private statusListeners = new Set<() => void>();

  start(): void {
    if (this.unsubscribeNetInfo) {
      return;
    }

    this.unsubscribeNetInfo = NetInfo.addEventListener((state: NetInfoState) => {
      const online =
        state.isConnected !== false && state.isInternetReachable !== false;

      if (online && this.wasOnline === false) {
        void this.trigger("netinfo-online");
      }
      this.wasOnline = online;
    });

    void this.trigger("startup");
  }

  stop(): void {
    if (this.unsubscribeNetInfo) {
      this.unsubscribeNetInfo();
      this.unsubscribeNetInfo = null;
    }
  }

  async trigger(reason: string = "manual"): Promise<FlushResult | null> {
    if (this.inFlight) {
      this.pendingTrigger = true;
      return null;
    }
    this.inFlight = true;
    this.setStatus("syncing");
    try {
      const result = await flushOfflineQueue({ execute: executeSyncAction });
      if (result.processed > 0 && result.failed === 0) {
        storage.setString(storageKeys.lastSyncedAt, new Date().toISOString());
        // After a successful sync, refresh caches from server to remove any
        // locally-created offline artifacts and store the canonical server state.
        try {
          // Drop local cached lists first so any offline-created items are removed,
          // then repopulate from the server.
          storage.setString(storageKeys.tasks, JSON.stringify([]));
          storage.setString(storageKeys.habits, JSON.stringify([]));
          await Promise.all([
            getTasks({ page: 1, limit: 500 }),
            getHabits({ page: 1, limit: 500 }),
          ]);
        } catch {
          // ignore
        }
      }
      return result;
    } finally {
      this.inFlight = false;
      this.setStatus("idle");
      if (this.pendingTrigger) {
        this.pendingTrigger = false;
        void this.trigger("queued-after-flush");
      }
    }
  }

  getStatus(): Status {
    return this.status;
  }

  subscribe(listener: () => void): () => void {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  private setStatus(next: Status): void {
    if (this.status === next) {
      return;
    }
    this.status = next;
    for (const listener of this.statusListeners) {
      listener();
    }
  }
}

export const syncRunner = new SyncRunner();

export function useSyncStatus(): Status {
  return useSyncExternalStore(
    (onChange) => syncRunner.subscribe(onChange),
    () => syncRunner.getStatus(),
    () => syncRunner.getStatus()
  );
}

export function usePendingSyncCount(): number {
  return useSyncExternalStore(
    (onChange) => offlineQueue.subscribe(onChange),
    () => offlineQueue.size(),
    () => offlineQueue.size()
  );
}
