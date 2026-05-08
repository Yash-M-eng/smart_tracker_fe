import type { Task } from "../tasks/tasks.store";
import type { Habit } from "./habitUtils";
import type { SyncAction } from "../offline/types";
import type {
  ProfileStats,
  SyncQueueEntity,
  SyncQueueItem,
  SyncQueueStatus,
  SyncQueueType,
} from "../profile/types";
import { MAX_FAILED_ATTEMPTS, MONTH_NAMES } from "../profile/constants";

export function computeStats(tasks: Task[], habits: Habit[]): ProfileStats {
  const totalTasksCompleted = tasks.filter((t) => t.isCompleted).length;
  const totalTasksPending = tasks.filter((t) => !t.isCompleted).length;
  const totalHabits = habits.length;
  const habitsOnStreak = habits.filter((h) => h.currentStreak > 0).length;
  const longestStreakEver = habits.reduce(
    (max, h) => Math.max(max, h.longestStreak),
    0
  );
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(Date.now() - 86400000 * i);
    return d.toISOString().split("T")[0];
  });
  const totalHabitCompletions = habits.reduce(
    (sum, h) =>
      sum + h.completedDates.filter((d) => last30Days.includes(d)).length,
    0
  );
  const maxPossible = habits.length * 30;
  const completionRateLast30Days =
    maxPossible > 0
      ? Math.round((totalHabitCompletions / maxPossible) * 100)
      : 0;

  return {
    totalTasksCompleted,
    totalTasksPending,
    totalHabits,
    habitsOnStreak,
    longestStreakEver,
    completionRateLast30Days,
    totalHabitCompletions,
  };
}

export function adaptAction(action: SyncAction): SyncQueueItem {
  let queueType: SyncQueueType = "UPDATE";
  if (action.type === "create") queueType = "CREATE";
  else if (action.type === "delete") queueType = "DELETE";

  let queueEntity: SyncQueueEntity = action.entity;
  if (action.entity === "habit" && action.type === "toggleDay") {
    queueEntity = "habit_complete";
  }

  const queueStatus: SyncQueueStatus =
    action.attempts >= MAX_FAILED_ATTEMPTS ? "failed" : "pending";

  return {
    id: action.id,
    type: queueType,
    entity: queueEntity,
    status: queueStatus,
    timestamp: action.createdAt,
  };
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatMonthYear(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}
