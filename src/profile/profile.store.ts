import { storage } from "../storage/mmkv";
import { storageKeys } from "../storage/keys";
import type { User } from "./types";

export function getUserFromStorage(): User | null {
  const raw = storage.getString(storageKeys.authUser);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function getLastSyncedAtFromStorage(): string | null {
  return storage.getString(storageKeys.lastSyncedAt);
}

export function clearAllUserData(): void {
  storage.delete(storageKeys.authUser);
  storage.delete(storageKeys.authToken);
  storage.delete(storageKeys.tasks);
  storage.delete(storageKeys.habits);
  storage.delete(storageKeys.offlineQueue);
}

export function clearLocalCache(): void {
  storage.delete(storageKeys.tasks);
  storage.delete(storageKeys.habits);
  storage.delete(storageKeys.offlineQueue);
}
