import React, { useCallback, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
  type RouteProp,
} from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { RootStackParamList } from "../../app/navigation/types";
import {
  getCompletionRate,
  isCompletedToday,
  type Habit,
} from "../../utils/habitUtils";
import { StreakBadge } from "../../components/habits/StreakBadge";
import { WeekGrid } from "../../components/habits/WeekGrid";
import { MonthCalendar } from "../../components/habits/MonthCalendar";
import { colors } from "../../theme/colors";
import { toggleHabitToday } from "../../habits/habits.api";

type HabitDetailNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "HabitDetail"
>;

type HabitDetailRouteProp = RouteProp<RootStackParamList, "HabitDetail">;

export function HabitDetailScreen(): React.ReactElement {
  const navigation = useNavigation<HabitDetailNavigationProp>();
  const route = useRoute<HabitDetailRouteProp>();
  const { habitId } = route.params;
  const queryClient = useQueryClient();

  const [habit, setHabit] = useState<Habit | null>(null);
  const [calendarMonth, setCalendarMonth] = useState<number>(
    new Date().getMonth()
  );
  const [calendarYear, setCalendarYear] = useState<number>(
    new Date().getFullYear()
  );

  useFocusEffect(
    useCallback(() => {
      const cached = queryClient.getQueryData<Habit[]>(["habits"]);
      setHabit(cached?.find((h) => h.id === habitId) ?? null);
    }, [habitId])
  );

  const handleBack = (): void => {
    console.log("Go back to HabitList");
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const handleEdit = (): void => {
    if (!habit) {
      return;
    }
    console.log("Navigate to EditHabit", habit.id);
    navigation.navigate("EditHabit", { habitId: habit.id });
  };

  const handleToggleToday = (): void => {
    if (!habit) {
      return;
    }
    if (toggleMutation.isPending) return;
    toggleMutation.mutate({ habitId: habit.id, completed: !isCompletedToday(habit) });
  };

  const toggleMutation = useMutation({
    mutationFn: (vars: { habitId: string; completed: boolean }) => toggleHabitToday(vars.habitId, vars.completed),
    onSuccess: (updated) => {
      queryClient.setQueryData<Habit[]>(["habits"], (prev) => prev?.map((h) => (h.id === updated.id ? updated : h)) ?? prev);
      setHabit(updated);
    },
    onError: (err) => {
      Alert.alert("Update failed", err instanceof Error ? err.message : "Please try again");
    },
  });

  const handlePrevMonth = (): void => {
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear((y) => y - 1);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = (): void => {
    const now = new Date();
    if (
      calendarYear === now.getFullYear() &&
      calendarMonth === now.getMonth()
    ) {
      return;
    }
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear((y) => y + 1);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  if (!habit) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBack}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Habit Detail</Text>
          <View style={{ width: 32 }} />
        </View>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Habit not found.</Text>
        </View>
      </View>
    );
  }

  const completedToday = isCompletedToday(habit);
  const completionRate = getCompletionRate(habit);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={handleBack}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Habit Detail</Text>
        <TouchableOpacity
          onPress={handleEdit}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>{habit.title}</Text>
          {habit.description && habit.description.length > 0 ? (
            <Text style={styles.heroDescription}>{habit.description}</Text>
          ) : null}

          <View style={styles.divider} />

          <View style={styles.streakRow}>
            <StreakBadge
              count={habit.currentStreak}
              type="current"
              size="md"
            />
            <StreakBadge
              count={habit.longestStreak}
              type="longest"
              size="md"
            />
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>This week</Text>
          <WeekGrid habit={habit} />

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {completionRate}%
              </Text>
              <Text style={styles.statLabel}>Last 30 days</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.amber }]}>
                {habit.completedDates.length}
              </Text>
              <Text style={styles.statLabel}>Total completions</Text>
            </View>
          </View>
        </View>

        <View style={styles.calendarCard}>
          <Text style={styles.calendarSectionLabel}>Monthly view</Text>
          <MonthCalendar
            habit={habit}
            year={calendarYear}
            month={calendarMonth}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
          />
        </View>

        {completedToday ? (
          <TouchableOpacity
            style={styles.completedTodayButton}
            onPress={handleToggleToday}
            activeOpacity={0.85}
          >
            <Text style={styles.completedTodayText}>Completed today ✓</Text>
            <Text style={styles.tapToUndoText}>Tap to undo</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.markTodayButton}
            onPress={handleToggleToday}
            activeOpacity={0.85}
          >
            <Text style={styles.markTodayText}>Mark Today Complete ✓</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

export default HabitDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.surface,
    paddingTop: 52,
    paddingHorizontal: 16,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backIcon: {
    fontSize: 22,
    color: colors.textPrimary,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  editText: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.amber,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroCard: {
    backgroundColor: colors.surface,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    ...Platform.select({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  heroDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 6,
    lineHeight: 20,
  },
  divider: {
    marginVertical: 16,
    height: 1,
    backgroundColor: colors.divider,
  },
  streakRow: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textLabel,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  calendarCard: {
    backgroundColor: colors.surface,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 16,
    padding: 20,
    ...Platform.select({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  calendarSectionLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: 12,
  },
  markTodayButton: {
    height: 52,
    backgroundColor: colors.success,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
    marginTop: 16,
  },
  markTodayText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.white,
  },
  completedTodayButton: {
    height: 52,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
    marginTop: 16,
  },
  completedTodayText: {
    fontSize: 16,
    fontWeight: "500",
    color: colors.success,
  },
  tapToUndoText: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
    textAlign: "center",
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  notFoundText: {
    fontSize: 14,
    color: colors.textMuted,
  },
});
