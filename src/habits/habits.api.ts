import { apiDelete, apiGet, apiPatch, apiPost } from "../api/client";
import type { Habit } from "../utils/habitUtils";
import { storage } from "../storage/mmkv";
import { storageKeys } from "../storage/keys";
import { isOnline } from "../offline/network";
import { offlineQueue } from "../offline/queue";
import { generateActionId, generateEntityId } from "../offline/ids";
import { calculateCurrentStreak, calculateLongestStreak, toDateString } from "../utils/habitUtils";

type BackendCompletion = {
  date: string;
  completed: boolean;
};

type BackendHabit = {
  _id: string;
  title: string;
  description?: string;
  frequency: "daily" | "weekly" | "monthly";
  currentStreak: number;
  bestStreak: number;
  completions: BackendCompletion[];
  createdAt: string;
  updatedAt: string;
};

type GetHabitsResponse = {
  success: true;
  habits: BackendHabit[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

type HabitResponse = { success: true; habit: BackendHabit };
type DeleteHabitResponse = { success: true; message: string };

function mapHabit(h: BackendHabit): Habit {
  return {
    id: h._id,
    title: h.title,
    description: h.description ?? "",
    frequency: "daily",
    completedDates: (h.completions ?? []).filter((c) => c.completed).map((c) => c.date),
    currentStreak: h.currentStreak ?? 0,
    longestStreak: h.bestStreak ?? 0,
    createdAt: h.createdAt,
    updatedAt: h.updatedAt,
  };
}

function readCachedHabits(): Habit[] {
  const raw = storage.getString(storageKeys.habits);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as Habit[]) : [];
  } catch {
    return [];
  }
}

function writeCachedHabits(habits: Habit[]) {
  storage.setString(storageKeys.habits, JSON.stringify(habits));
}

function nowIso(): string {
  return new Date().toISOString();
}

export async function getHabits(params?: { page?: number; limit?: number }): Promise<Habit[]> {
  const online = await isOnline();
  if (!online) return readCachedHabits();

  const page = params?.page ?? 1;
  const limit = params?.limit ?? 50;
  const res = await apiGet<GetHabitsResponse>(`/api/habits?page=${page}&limit=${limit}`);
  const mapped = res.habits.map(mapHabit);
  writeCachedHabits(mapped);
  return mapped;
}

export async function createHabit(input: { title: string; description?: string; frequency?: "daily" | "weekly" | "monthly" }) {
  const online = await isOnline();
  if (!online) {
    const now = nowIso();
    const local: Habit = {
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
    writeCachedHabits([local, ...readCachedHabits()]);
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: Date.now(),
      attempts: 0,
      entity: "habit",
      type: "create",
      payload: local,
    });
    return local;
  }

  const res = await apiPost<HabitResponse>("/api/habits", {
    title: input.title,
    description: input.description,
    frequency: input.frequency ?? "daily",
  });
  const mapped = mapHabit(res.habit);
  writeCachedHabits([mapped, ...readCachedHabits().filter((h) => h.id !== mapped.id)]);
  return mapped;
}

export async function updateHabit(
  habitId: string,
  patch: { title?: string; description?: string; frequency?: "daily" | "weekly" | "monthly" },
) {
  const online = await isOnline();
  if (!online) {
    const cached = readCachedHabits();
    const existing = cached.find((h) => h.id === habitId);
    const updated: Habit = {
      ...(existing ?? {
        id: habitId,
        title: "",
        description: "",
        frequency: "daily",
        completedDates: [],
        currentStreak: 0,
        longestStreak: 0,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      }),
      title: patch.title ?? existing?.title ?? "",
      description: patch.description ?? existing?.description ?? "",
      updatedAt: nowIso(),
    };
    writeCachedHabits(cached.map((h) => (h.id === habitId ? updated : h)));
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: Date.now(),
      attempts: 0,
      entity: "habit",
      type: "update",
      payload: { id: habitId, patch: { title: patch.title, description: patch.description } },
    });
    return updated;
  }

  const res = await apiPatch<HabitResponse>(`/api/habits/${habitId}`, patch);
  const mapped = mapHabit(res.habit);
  writeCachedHabits(readCachedHabits().map((h) => (h.id === mapped.id ? mapped : h)));
  return mapped;
}

export async function deleteHabit(habitId: string) {
  const online = await isOnline();
  if (!online) {
    writeCachedHabits(readCachedHabits().filter((h) => h.id !== habitId));
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: Date.now(),
      attempts: 0,
      entity: "habit",
      type: "delete",
      payload: { id: habitId },
    });
    return { message: "Deleted locally (will sync)" };
  }

  const res = await apiDelete<DeleteHabitResponse>(`/api/habits/${habitId}`);
  writeCachedHabits(readCachedHabits().filter((h) => h.id !== habitId));
  return { message: res.message };
}

export async function toggleHabitToday(habitId: string, completed: boolean) {
  const online = await isOnline();
  if (!online) {
    const cached = readCachedHabits();
    const existing = cached.find((h) => h.id === habitId);
    if (!existing) {
      throw new Error("Habit not found");
    }
    const today = toDateString(new Date());
    const nextDates = completed
      ? Array.from(new Set([...existing.completedDates, today]))
      : existing.completedDates.filter((d) => d !== today);

    const updated: Habit = {
      ...existing,
      completedDates: nextDates,
      currentStreak: calculateCurrentStreak(nextDates),
      longestStreak: Math.max(calculateLongestStreak(nextDates), existing.longestStreak),
      updatedAt: nowIso(),
    };

    writeCachedHabits(cached.map((h) => (h.id === habitId ? updated : h)));
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: Date.now(),
      attempts: 0,
      entity: "habit",
      type: "toggleDay",
      payload: { id: habitId, date: today, completed },
    });
    return updated;
  }

  const res = await apiPatch<HabitResponse>(`/api/habits/${habitId}/toggle`, { completed });
  const mapped = mapHabit(res.habit);
  writeCachedHabits(readCachedHabits().map((h) => (h.id === mapped.id ? mapped : h)));
  return mapped;
}

