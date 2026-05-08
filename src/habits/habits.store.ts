import { storage } from "../storage/mmkv";
import { storageKeys } from "../storage/keys";
import type { Habit } from "../utils/habitUtils";

const SEED_HABITS: Habit[] = [
  {
    id: "seed-habit-1",
    title: "Morning meditation",
    description: "10 minutes of mindfulness to start the day",
    frequency: "daily",
    completedDates: [],
    currentStreak: 0,
    longestStreak: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "seed-habit-2",
    title: "Read 30 minutes",
    frequency: "daily",
    completedDates: [],
    currentStreak: 0,
    longestStreak: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "seed-habit-3",
    title: "Drink 2L water",
    description: "Stay hydrated throughout the day",
    frequency: "daily",
    completedDates: [],
    currentStreak: 0,
    longestStreak: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const getHabitsFromStorage = (): Habit[] => {
  const raw = storage.getString(storageKeys.habits);
  if (raw == null) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Habit[]) : [];
  } catch {
    return [];
  }
};

export const saveHabitsToStorage = (habits: Habit[]): void => {
  storage.setString(storageKeys.habits, JSON.stringify(habits));
};

export const seedHabitsIfEmpty = (): Habit[] => {
  const existing = getHabitsFromStorage();
  if (existing.length === 0 && storage.getString(storageKeys.habits) == null) {
    saveHabitsToStorage(SEED_HABITS);
    return SEED_HABITS;
  }
  return existing;
};

export const getHabitById = (habitId: string): Habit | undefined => {
  return getHabitsFromStorage().find((h) => h.id === habitId);
};
