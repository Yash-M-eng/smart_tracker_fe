import React, { useCallback, useEffect, useState } from "react";
import {
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import NetInfo, { type NetInfoState } from "@react-native-community/netinfo";
import {
  useFocusEffect,
  useNavigation,
} from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { RootStackParamList } from "../../app/navigation/types";
import { isCompletedToday, type Habit } from "../../utils/habitUtils";
import { HabitCard } from "../../components/habits/HabitCard";
import { colors } from "../../theme/colors";
import { getHabits, toggleHabitToday } from "../../habits/habits.api";

type HabitListNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Home"
>;

function getOfflineFromNetInfo(state: NetInfoState): boolean {
  return state.isConnected === false || state.isInternetReachable === false;
}

export function HabitListScreen(): React.ReactElement {
  const navigation = useNavigation<HabitListNavigationProp>();
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [isBannerDismissed, setIsBannerDismissed] = useState<boolean>(false);

  const queryClient = useQueryClient();

  const habitsQuery = useQuery({
    queryKey: ["habits"],
    queryFn: () => getHabits({ page: 1, limit: 100 }),
  });

  const toggleMutation = useMutation({
    mutationFn: (vars: { habitId: string; completed: boolean }) => toggleHabitToday(vars.habitId, vars.completed),
    onSuccess: (updated) => {
      queryClient.setQueryData<Habit[]>(["habits"], (prev) => {
        if (!prev) return prev;
        return prev.map((h) => (h.id === updated.id ? updated : h));
      });
    },
  });

  const habits = habitsQuery.data ?? [];

  useEffect(() => {
    let isMounted = true;

    NetInfo.fetch().then((state) => {
      if (!isMounted) {
        return;
      }
      setIsOffline(getOfflineFromNetInfo(state));
    });

    const unsubscribe = NetInfo.addEventListener((state) => {
      const offline = getOfflineFromNetInfo(state);
      setIsOffline(offline);
      if (!offline) {
        setIsBannerDismissed(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const handleToggleToday = (habitId: string): void => {
    const current = habits.find((h) => h.id === habitId);
    if (!current) return;
    toggleMutation.mutate({ habitId, completed: !isCompletedToday(current) });
  };

  const handleRefresh = (): void => {
    void habitsQuery.refetch();
  };

  const handleOpenHabit = (habitId: string): void => {
    console.log("Navigate to HabitDetail", habitId);
    navigation.navigate("HabitDetail", { habitId });
  };

  const handleCreateHabit = (): void => {
    console.log("Navigate to CreateHabit");
    navigation.navigate("CreateHabit");
  };

  const handleDismissOffline = (): void => {
    setIsBannerDismissed(true);
  };

  const showOfflineBanner = isOffline && !isBannerDismissed;

  const completedTodayCount = habits.filter((h) => isCompletedToday(h)).length;
  const longestAcrossAll = habits.reduce(
    (max, h) => Math.max(max, h.longestStreak),
    0
  );
  const onStreakCount = habits.filter((h) => h.currentStreak > 0).length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>My Habits</Text>
          <Text style={styles.headerSubtitle}>
            {habits.length} active habits
          </Text>
        </View>
      </View>

      <View style={styles.summaryStrip}>
        <View style={styles.statPill}>
          <Text style={styles.statPillText}>
            🔥 {completedTodayCount}/{habits.length} today
          </Text>
        </View>
        <View style={styles.statPill}>
          <Text style={styles.statPillText}>
            ⚡ {longestAcrossAll} best streak
          </Text>
        </View>
        <View style={styles.statPill}>
          <Text style={styles.statPillText}>
            📅 {onStreakCount} on a streak
          </Text>
        </View>
      </View>

      {showOfflineBanner ? (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineIcon}>⚠</Text>
          <Text style={styles.offlineMessage}>
            You&apos;re offline — changes will sync when reconnected
          </Text>
          <TouchableOpacity
            onPress={handleDismissOffline}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.offlineDismiss}>✕</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={habitsQuery.isFetching}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {habits.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🌱</Text>
            <Text style={styles.emptyTitle}>No habits yet</Text>
            <Text style={styles.emptySubtitle}>
              Build your first habit and start your streak
            </Text>
          </View>
        ) : (
          habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onToggleToday={() => handleToggleToday(habit.id)}
              onPress={() => handleOpenHabit(habit.id)}
            />
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={handleCreateHabit}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

export default HabitListScreen;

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
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {},
  headerTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  summaryStrip: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    gap: 8,
  },
  statPill: {
    backgroundColor: colors.background,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statPillText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textLabel,
  },
  offlineBanner: {
    backgroundColor: colors.dangerBgSoft,
    borderLeftWidth: 4,
    borderLeftColor: colors.danger,
    paddingVertical: 10,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  offlineIcon: {
    fontSize: 14,
    color: colors.dangerText,
  },
  offlineMessage: {
    fontSize: 12,
    color: colors.dangerText,
    fontWeight: "500",
    flex: 1,
  },
  offlineDismiss: {
    fontSize: 14,
    color: colors.dangerText,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: "center",
    marginTop: 60,
    paddingHorizontal: 24,
  },
  emptyEmoji: {
    fontSize: 48,
    textAlign: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.textLabel,
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 6,
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.amber,
    ...Platform.select({
      ios: {
        shadowColor: colors.amber,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  fabIcon: {
    fontSize: 30,
    color: colors.white,
    lineHeight: 56,
    textAlign: "center",
  },
});
