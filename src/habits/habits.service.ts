import {
  getHabitById,
  getHabitsFromStorage,
  saveHabitsToStorage,
} from "./habits.store";
import {
  toDateString,
  toggleTodayCompletion,
  type Habit,
} from "../utils/habitUtils";
import { offlineQueue } from "../offline/queue";
import { syncRunner } from "../offline/syncRunner";
import { generateActionId, generateEntityId } from "../offline/ids";
import type { HabitUpdatePatch } from "../offline/types";

function nowMs(): number {
  return Date.now();
}

function nowIso(): string {
  return new Date().toISOString();
}

export interface CreateHabitInput {
  title: string;
  description?: string;
}

export const habitsService = {
  createHabit(input: CreateHabitInput): Habit {
    const now = nowIso();
    const habit: Habit = {
      id: generateEntityId("habit"),
      title: input.title.trim(),
      description: input.description?.trim() ?? "",
      frequency: "daily",
      completedDates: [],
      currentStreak: 0,
      longestStreak: 0,
      createdAt: now,
      updatedAt: now,
    };
    saveHabitsToStorage([...getHabitsFromStorage(), habit]);
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: nowMs(),
      attempts: 0,
      entity: "habit",
      type: "create",
      payload: habit,
    });
    void syncRunner.trigger("habit.create");
    return habit;
  },

  updateHabit(
    habitId: string,
    patch: HabitUpdatePatch
  ): Habit | undefined {
    const habits = getHabitsFromStorage();
    let updated: Habit | undefined;
    const next = habits.map((h) => {
      if (h.id !== habitId) {
        return h;
      }
      updated = { ...h, ...patch, updatedAt: nowIso() };
      return updated;
    });
    if (!updated) {
      return undefined;
    }
    saveHabitsToStorage(next);
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: nowMs(),
      attempts: 0,
      entity: "habit",
      type: "update",
      payload: { id: habitId, patch },
    });
    void syncRunner.trigger("habit.update");
    return updated;
  },

  deleteHabit(habitId: string): void {
    const habits = getHabitsFromStorage();
    saveHabitsToStorage(habits.filter((h) => h.id !== habitId));
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: nowMs(),
      attempts: 0,
      entity: "habit",
      type: "delete",
      payload: { id: habitId },
    });
    void syncRunner.trigger("habit.delete");
  },

  toggleTodayCompletion(habitId: string): Habit | undefined {
    const before = getHabitById(habitId);
    if (!before) {
      return undefined;
    }
    const today = toDateString(new Date());
    const willComplete = !before.completedDates.includes(today);

    const habits = getHabitsFromStorage();
    let updated: Habit | undefined;
    const next = habits.map((h) => {
      if (h.id !== habitId) {
        return h;
      }
      updated = toggleTodayCompletion(h);
      return updated;
    });
    if (!updated) {
      return undefined;
    }
    saveHabitsToStorage(next);

    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: nowMs(),
      attempts: 0,
      entity: "habit",
      type: "toggleDay",
      payload: { id: habitId, date: today, completed: willComplete },
    });
    void syncRunner.trigger("habit.toggleDay");
    return updated;
  },
};
