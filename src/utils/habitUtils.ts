export type HabitFrequency = "daily";

export interface Habit {
  id: string;
  title: string;
  description?: string;
  frequency: HabitFrequency;
  completedDates: string[];
  currentStreak: number;
  longestStreak: number;
  createdAt: string;
  updatedAt: string;
}

export interface HabitForm {
  title: string;
  description: string;
}

export interface ValidationErrors {
  title?: string;
}

export interface WeekDayCell {
  dateStr: string;
  label: string;
  isCompleted: boolean;
  isToday: boolean;
}

export interface MonthDayCell {
  dateStr: string;
  day: number;
  isCompleted: boolean;
  isCurrentMonth: boolean;
}

const MS_PER_DAY = 86400000;

export const toDateString = (date: Date): string => {
  return date.toISOString().split("T")[0] as string;
};

export const isCompletedToday = (habit: Habit): boolean => {
  return habit.completedDates.includes(toDateString(new Date()));
};

export const calculateCurrentStreak = (completedDates: string[]): number => {
  if (completedDates.length === 0) {
    return 0;
  }
  const sorted = [...completedDates].sort().reverse();
  const today = toDateString(new Date());
  const yesterday = toDateString(new Date(Date.now() - MS_PER_DAY));
  if (sorted[0] !== today && sorted[0] !== yesterday) {
    return 0;
  }
  let streak = 0;
  let expected =
    sorted[0] === today
      ? new Date()
      : new Date(Date.now() - MS_PER_DAY);
  for (const dateStr of sorted) {
    if (dateStr === toDateString(expected)) {
      streak++;
      expected = new Date(expected.getTime() - MS_PER_DAY);
    } else {
      break;
    }
  }
  return streak;
};

export const calculateLongestStreak = (completedDates: string[]): number => {
  if (completedDates.length === 0) {
    return 0;
  }
  const sorted = [...completedDates].sort();
  let longest = 1;
  let current = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1] as string);
    const curr = new Date(sorted[i] as string);
    const diff = (curr.getTime() - prev.getTime()) / MS_PER_DAY;
    if (diff === 1) {
      current++;
      longest = Math.max(longest, current);
    } else if (diff > 1) {
      current = 1;
    }
  }
  return longest;
};

export const toggleTodayCompletion = (habit: Habit): Habit => {
  const today = toDateString(new Date());
  let updatedDates: string[];
  if (habit.completedDates.includes(today)) {
    updatedDates = habit.completedDates.filter((d) => d !== today);
  } else {
    updatedDates = [...habit.completedDates, today];
  }
  const currentStreak = calculateCurrentStreak(updatedDates);
  const longestStreak = Math.max(
    calculateLongestStreak(updatedDates),
    habit.longestStreak
  );
  return {
    ...habit,
    completedDates: updatedDates,
    currentStreak,
    longestStreak,
    updatedAt: new Date().toISOString(),
  };
};

export const getLast7Days = (habit: Habit): WeekDayCell[] => {
  const todayStr = toDateString(new Date());
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(Date.now() - MS_PER_DAY * (6 - i));
    const dateStr = toDateString(date);
    return {
      dateStr,
      label: date.toLocaleDateString("en", { weekday: "narrow" }),
      isCompleted: habit.completedDates.includes(dateStr),
      isToday: dateStr === todayStr,
    };
  });
};

export const getMonthDays = (
  habit: Habit,
  year: number,
  month: number
): MonthDayCell[] => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startPadding = firstDay.getDay();
  const days: MonthDayCell[] = [];
  for (let i = 0; i < startPadding; i++) {
    days.push({
      dateStr: "",
      day: 0,
      isCompleted: false,
      isCurrentMonth: false,
    });
  }
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d);
    const dateStr = toDateString(date);
    days.push({
      dateStr,
      day: d,
      isCompleted: habit.completedDates.includes(dateStr),
      isCurrentMonth: true,
    });
  }
  return days;
};

export const formatStreak = (count: number): string => {
  if (count === 0) {
    return "No streak";
  }
  if (count === 1) {
    return "1 day";
  }
  return `${count} days`;
};

export const getCompletionRate = (habit: Habit): number => {
  const days = Array.from({ length: 30 }, (_, i) =>
    toDateString(new Date(Date.now() - MS_PER_DAY * i))
  );
  const completed = days.filter((d) => habit.completedDates.includes(d)).length;
  return Math.round((completed / 30) * 100);
};
