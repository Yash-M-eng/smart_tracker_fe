import { apiDelete, apiGet, apiPatch, apiPost } from "../api/client";
import type { Habit } from "../utils/habitUtils";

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

export async function getHabits(params?: { page?: number; limit?: number }): Promise<Habit[]> {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 50;
  const res = await apiGet<GetHabitsResponse>(`/api/habits?page=${page}&limit=${limit}`);
  return res.habits.map(mapHabit);
}

export async function createHabit(input: { title: string; description?: string; frequency?: "daily" | "weekly" | "monthly" }) {
  const res = await apiPost<HabitResponse>("/api/habits", {
    title: input.title,
    description: input.description,
    frequency: input.frequency ?? "daily",
  });
  return mapHabit(res.habit);
}

export async function updateHabit(
  habitId: string,
  patch: { title?: string; description?: string; frequency?: "daily" | "weekly" | "monthly" },
) {
  const res = await apiPatch<HabitResponse>(`/api/habits/${habitId}`, patch);
  return mapHabit(res.habit);
}

export async function deleteHabit(habitId: string) {
  const res = await apiDelete<DeleteHabitResponse>(`/api/habits/${habitId}`);
  return { message: res.message };
}

export async function toggleHabitToday(habitId: string, completed: boolean) {
  const res = await apiPatch<HabitResponse>(`/api/habits/${habitId}/toggle`, { completed });
  return mapHabit(res.habit);
}

