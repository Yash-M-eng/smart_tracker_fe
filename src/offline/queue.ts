import { storage } from "../storage/mmkv";
import { storageKeys } from "../storage/keys";
import type { SyncAction } from "./types";

type Listener = () => void;
const listeners = new Set<Listener>();

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

function readQueue(): SyncAction[] {
  const raw = storage.getString(storageKeys.offlineQueue);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as SyncAction[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeQueue(queue: SyncAction[]): void {
  storage.setString(storageKeys.offlineQueue, JSON.stringify(queue));
  notify();
}

export const offlineQueue = {
  list(): SyncAction[] {
    return readQueue();
  },
  size(): number {
    return readQueue().length;
  },
  enqueue(action: SyncAction): void {
    const queue = readQueue();
    queue.push(action);
    writeQueue(queue);
  },
  replaceAll(actions: SyncAction[]): void {
    writeQueue(actions);
  },
  clear(): void {
    writeQueue([]);
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
