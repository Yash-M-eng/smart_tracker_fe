import type { User } from "./types";
export const MAX_FAILED_ATTEMPTS = 3;

export const MONTH_NAMES: readonly string[] = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const FALLBACK_USER: User = {
  id: "local-user",
  fullName: "Demo User",
  email: "demo@smarttracker.app",
  isVerified: true,
  createdAt: new Date().toISOString(),
};
