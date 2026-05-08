import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { colors } from "../../theme/colors";
import { StatCard } from "../../components/profile/StatCard";
import { InfoRow } from "../../components/profile/InfoRow";
import { SyncStatusCard } from "../../components/profile/SyncStatusCard";
import { offlineQueue } from "../../offline/queue";
import type {
  ProfileStats,
  SyncQueueItem,
  User,
} from "../../profile/types";
import {
  clearAllUserData,
  clearLocalCache,
  getLastSyncedAtFromStorage,
} from "../../profile/profile.store";
import { logout } from "../../auth/auth.api";
import { getHabits } from "../../habits/habits.api";
import { getTasks } from "../../tasks/tasks.api";
import { getUserProfile } from "../../profile/profile.api";
import { syncRunner, usePendingSyncCount, useSyncStatus } from "../../offline/syncRunner";
import {
  adaptAction,
  computeStats,
  formatMonthYear,
  getInitials,
} from "../../utils/profileUtils";

const SCREEN_WIDTH = Dimensions.get("window").width;
const STAT_CARD_WIDTH = (SCREEN_WIDTH - 48) / 2;

function getOfflineFromNetInfo(state: NetInfoState): boolean {
  return state.isConnected === false || state.isInternetReachable === false;
}

export function ProfileScreen(): React.ReactElement {
  const queryClient = useQueryClient();
  const syncStatus = useSyncStatus();
  const pendingSyncCount = usePendingSyncCount();
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState<boolean>(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const profileQuery = useQuery({
    queryKey: ["profile"],
    queryFn: () => getUserProfile(),
  });

  const habitsQuery = useQuery({
    queryKey: ["habits"],
    queryFn: () => getHabits({ page: 1, limit: 200 }),
  });

  const tasksQuery = useQuery({
    queryKey: ["tasks"],
    queryFn: () => getTasks({ page: 1, limit: 200 }),
  });

  const logoutMutation = useMutation({
    mutationFn: () => logout(),
    onSuccess: () => {
      clearAllUserData();
      queryClient.clear();
      setShowLogoutConfirm(false);
    },
    onError: (err) => {
      clearAllUserData();
      queryClient.clear();
      setShowLogoutConfirm(false);
      Alert.alert("Signed out", "We signed you out on this device.");
    },
  });

  useEffect(() => {
    const queue: SyncQueueItem[] = offlineQueue.list().map(adaptAction);
    const lastSync = getLastSyncedAtFromStorage();

    setSyncQueue(queue);
    setLastSyncedAt(lastSync);
  }, []);

  const handleRefresh = async (): Promise<void> => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        profileQuery.refetch(),
        habitsQuery.refetch(),
        tasksQuery.refetch(),
      ]);
      // Refresh local sync metadata as well
      setSyncQueue(offlineQueue.list().map(adaptAction));
      setLastSyncedAt(getLastSyncedAtFromStorage());
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    NetInfo.fetch().then((state) => {
      if (!isMounted) return;
      setIsOffline(getOfflineFromNetInfo(state));
    });

    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOffline(getOfflineFromNetInfo(state));
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const handleLogout = (): void => {
    if (logoutMutation.isPending) return;
    logoutMutation.mutate();
  };

  const handleClearLocal = (): void => {
    clearLocalCache();
  };

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>): void => {
    setIsScrolled(e.nativeEvent.contentOffset.y > 60);
  };

  const user: User | undefined = profileQuery.data?.user;
  const serverStats: ProfileStats | undefined = profileQuery.data?.stats;

  const computedStats: ProfileStats | undefined =
    habitsQuery.data && tasksQuery.data
      ? computeStats(tasksQuery.data, habitsQuery.data)
      : undefined;

  const stats: ProfileStats | undefined =
    computedStats && serverStats
      ? {
          ...serverStats,
          // keep server counts but enrich with computed completion stats
          completionRateLast30Days: computedStats.completionRateLast30Days,
          totalHabitCompletions: computedStats.totalHabitCompletions,
        }
      : serverStats ?? computedStats;

  if (!user || !stats) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
        <View style={styles.loadingState}>
          <Text style={styles.loadingText}>Loading…</Text>
        </View>
      </View>
    );
  }

  const initials = getInitials(user.fullName);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      <View
        style={[
          styles.header,
          { paddingBottom: isScrolled ? 10 : 20 },
        ]}
      >
        {isScrolled ? (
          <View style={styles.headerCollapsed}>
            <View style={styles.avatarSmall}>
              <Text style={styles.avatarSmallText}>{initials}</Text>
            </View>
            <Text style={styles.headerCollapsedName}>{user.fullName}</Text>
            <View style={styles.headerSpacer} />
          </View>
        ) : (
          <View style={styles.headerExpanded}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.headerInfo}>
              <Text style={styles.headerName}>{user.fullName}</Text>
              <Text style={styles.headerEmail}>{user.email}</Text>
              {user.isVerified ? (
                <View style={styles.verifiedRow}>
                  <Text style={styles.verifiedIcon}>{"\u2713"}</Text>
                  <Text style={styles.verifiedText}>Verified account</Text>
                </View>
              ) : null}
            </View>
          </View>
        )}
      </View>

      <View style={styles.memberSinceBanner}>
        <Text style={styles.memberSinceText}>
          Member since {formatMonthYear(user.createdAt)}
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing || profileQuery.isFetching}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        <Text style={styles.sectionLabel}>Overview</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCardWrapper, { width: STAT_CARD_WIDTH }]}>
            <StatCard
              emoji={"\u2705"}
              value={stats.totalTasksCompleted}
              label="Tasks completed"
              accent={colors.success}
            />
          </View>
          <View style={[styles.statCardWrapper, { width: STAT_CARD_WIDTH }]}>
            <StatCard
              emoji={"\u23F3"}
              value={stats.totalTasksPending}
              label="Tasks pending"
              accent={colors.amber}
            />
          </View>
          <View style={[styles.statCardWrapper, { width: STAT_CARD_WIDTH }]}>
            <StatCard
              emoji={"\uD83D\uDD25"}
              value={stats.longestStreakEver}
              label="Longest streak"
              accent={colors.danger}
            />
          </View>
          <View style={[styles.statCardWrapper, { width: STAT_CARD_WIDTH }]}>
            <StatCard
              emoji={"\uD83D\uDCAA"}
              value={stats.habitsOnStreak}
              label="Habits on streak"
              accent={colors.primary}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>Habit Performance</Text>
        <View style={styles.performanceCard}>
          <View style={styles.performanceHeader}>
            <Text style={styles.performanceLabel}>30-day completion rate</Text>
            <Text style={styles.performanceValue}>
              {stats.completionRateLast30Days}%
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${stats.completionRateLast30Days}%` },
              ]}
            />
          </View>
          <View style={styles.performanceFooter}>
            <Text style={styles.performanceFooterText}>
              {stats.totalHabitCompletions} completions
            </Text>
            <Text style={styles.performanceFooterText}>
              {stats.totalHabits} habits tracked
            </Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.accountCard}>
          <InfoRow
            icon={"\uD83D\uDC64"}
            label="Full name"
            value={user.fullName}
          />
          <InfoRow icon={"\uD83D\uDCE7"} label="Email" value={user.email} />
          <InfoRow
            icon={"\u2705"}
            label="Verification"
            value={user.isVerified ? "Verified" : "Not verified"}
            valueColor={user.isVerified ? colors.success : colors.danger}
          />
          <InfoRow
            icon={"\uD83D\uDCC5"}
            label="Member since"
            value={formatMonthYear(user.createdAt)}
          />
          <InfoRow
            icon={"\uD83D\uDD14"}
            label="Notifications"
            value="Enabled"
            onPress={() => {}}
          />
          <InfoRow
            icon={"\uD83D\uDD12"}
            label="Change password"
            value="Update your password"
            onPress={() => {}}
          />
        </View>

        <Text style={styles.sectionLabel}>Sync</Text>
        <SyncStatusCard
          queue={syncQueue}
          lastSyncedAt={lastSyncedAt}
          isOffline={isOffline}
          isSyncing={syncStatus === "syncing"}
        />
        <TouchableOpacity
          style={styles.forceSyncButton}
          onPress={async () => {
            if (isOffline) {
              Alert.alert("Offline", "Connect to the internet to sync.");
              return;
            }
            if (pendingSyncCount === 0) {
              Alert.alert("Up to date", "No pending changes to sync.");
              return;
            }
            await syncRunner.trigger("profile-force-sync");
            setSyncQueue(offlineQueue.list().map(adaptAction));
            setLastSyncedAt(getLastSyncedAtFromStorage());
          }}
          activeOpacity={0.7}
        >
          <Text style={styles.forceSyncIcon}>{"\u21BA"}</Text>
          <Text style={styles.forceSyncText}>Force sync now</Text>
        </TouchableOpacity>

        <Text style={styles.sectionLabel}>Danger Zone</Text>
        <View style={styles.accountCard}>
          <InfoRow
            icon={"\uD83D\uDEAA"}
            label="Sign out"
            value="Log out of your account"
            valueColor={colors.danger}
            onPress={() => setShowLogoutConfirm(true)}
          />
          <InfoRow
            icon={"\uD83D\uDDD1"}
            label="Clear local data"
            value="Remove all cached data"
            valueColor={colors.danger}
            onPress={handleClearLocal}
          />
        </View>
      </ScrollView>

      {showLogoutConfirm ? (
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Sign out?</Text>
            <Text style={styles.modalMessage}>
              You will be logged out and all local data will be cleared.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowLogoutConfirm(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSignOutButton}
                onPress={handleLogout}
                activeOpacity={0.85}
              >
                <Text style={styles.modalSignOutText}>Yes, sign out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    position: "relative",
  },
  loadingState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  header: {
    backgroundColor: colors.surface,
    paddingTop: 52,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  headerExpanded: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.avatarBg,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.avatarText,
    textAlign: "center",
    lineHeight: 60,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  headerEmail: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  verifiedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 5,
  },
  verifiedIcon: {
    fontSize: 11,
    color: colors.success,
  },
  verifiedText: {
    fontSize: 11,
    color: colors.success,
    fontWeight: "500",
  },
  headerCollapsed: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  avatarSmall: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.avatarBg,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarSmallText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.avatarText,
    textAlign: "center",
    lineHeight: 34,
  },
  headerCollapsedName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  headerSpacer: {
    width: 34,
  },
  memberSinceBanner: {
    backgroundColor: colors.background,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  memberSinceText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 48,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: colors.textMuted,
    textTransform: "uppercase",
    marginTop: 20,
    marginBottom: 10,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  statCardWrapper: {},
  performanceCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    ...Platform.select({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  performanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  performanceLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.textLabel,
  },
  performanceValue: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.primary,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.divider,
    overflow: "hidden",
  },
  progressFill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  performanceFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  performanceFooterText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  accountCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  forceSyncButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    marginTop: 10,
  },
  forceSyncIcon: {
    fontSize: 16,
    color: colors.primary,
  },
  forceSyncText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.primary,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.modalBackdrop,
    zIndex: 999,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  modalBox: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 24,
    width: "100%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
    textAlign: "center",
  },
  modalMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
  modalActions: {
    marginTop: 20,
    gap: 10,
  },
  modalCancelButton: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.textSecondary,
  },
  modalSignOutButton: {
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSignOutText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.white,
  },
});
