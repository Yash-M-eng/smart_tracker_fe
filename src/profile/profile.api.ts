import { apiGet } from "../api/client";
import type { ProfileStats, User } from "./types";

type UserProfileResponse = {
  success: true;
  user: {
    name: string;
    email: string;
    isVerified: boolean;
    createdAt: string;
    taskStats: {
      completed: number;
      pending: number;
      total: number;
    };
    habitStats: {
      totalHabits: number;
      activeStreakHabits: number;
      longestStreak: number;
    };
  };
};

export async function getUserProfile() {
  const res = await apiGet<UserProfileResponse>("/api/users/profile");

  const user: User = {
    id: "me",
    fullName: res.user.name,
    email: res.user.email,
    isVerified: res.user.isVerified,
    createdAt: res.user.createdAt,
  };

  const stats: ProfileStats = {
    totalTasksCompleted: res.user.taskStats.completed,
    totalTasksPending: res.user.taskStats.pending,
    totalHabits: res.user.habitStats.totalHabits,
    habitsOnStreak: res.user.habitStats.activeStreakHabits,
    longestStreakEver: res.user.habitStats.longestStreak,
    completionRateLast30Days: 0,
    totalHabitCompletions: 0,
  };

  return { user, stats };
}

