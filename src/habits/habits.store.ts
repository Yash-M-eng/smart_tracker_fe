import { useSyncExternalStore } from "react";
import { mmkv, storage } from "../storage/mmkv";
import { storageKeys } from "../storage/keys";
import type { Habit } from "../utils/habitUtils";

let cache: Habit[] | null = null;

function readFromStorage(): Habit[] {
  const raw = storage.getString(storageKeys.habits);
  if (raw == null) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Habit[]) : [];
  } catch {
    return [];
  }
}

function writeToStorage(habits: Habit[]): void {
  storage.setString(storageKeys.habits, JSON.stringify(habits));
}

export const habitsStore = {
  getAll(): Habit[] {
    if (cache == null) cache = readFromStorage();
    return cache;
  },
  getById(habitId: string): Habit | undefined {
    return habitsStore.getAll().find((h) => h.id === habitId);
  },
  setAll(habits: Habit[]): void {
    cache = habits;
    writeToStorage(habits);
  },
  add(habit: Habit): void {
    habitsStore.setAll([...habitsStore.getAll(), habit]);
  },
  update(habitId: string, patch: Partial<Omit<Habit, "id" | "createdAt">>): Habit | undefined {
    let updated: Habit | undefined;
    const next = habitsStore.getAll().map((h) => {
      if (h.id !== habitId) return h;
      updated = { ...h, ...patch, updatedAt: new Date().toISOString() };
      return updated;
    });
    habitsStore.setAll(next);
    return updated;
  },
  remove(habitId: string): void {
    habitsStore.setAll(habitsStore.getAll().filter((h) => h.id !== habitId));
  },
};

export function useHabits(): Habit[] {
  return useSyncExternalStore(
    (onChange) => {
      const sub = mmkv.addOnValueChangedListener((key) => {
        if (key === storageKeys.habits) {
          cache = readFromStorage();
          onChange();
        }
      });
      return () => sub.remove();
    },
    () => habitsStore.getAll(),
    () => habitsStore.getAll(),
  );
}
