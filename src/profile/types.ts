export interface User {
  id: string;
  fullName: string;
  email: string;
  isVerified: boolean;
  createdAt: string;
}

export interface ProfileStats {
  totalTasksCompleted: number;
  totalTasksPending: number;
  totalHabits: number;
  habitsOnStreak: number;
  longestStreakEver: number;
  completionRateLast30Days: number;
  totalHabitCompletions: number;
}

export type SyncQueueStatus = "pending" | "synced" | "failed";
export type SyncQueueType = "CREATE" | "UPDATE" | "DELETE";
export type SyncQueueEntity = "task" | "habit" | "habit_complete";

export interface SyncQueueItem {
  id: string;
  type: SyncQueueType;
  entity: SyncQueueEntity;
  status: SyncQueueStatus;
  timestamp: number;
}
