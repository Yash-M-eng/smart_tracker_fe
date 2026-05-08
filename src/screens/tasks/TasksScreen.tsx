import React, { useEffect, useState } from "react";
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
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { RootStackParamList } from "../../app/navigation/types";
import type { Task } from "../../tasks/tasks.store";
import { colors } from "../../theme/colors";
import { getTasks, setTaskCompleted } from "../../tasks/tasks.api";

const MONTH_ABBREVIATIONS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function formatDueDate(dueDate: string): string {
  const due = new Date(dueDate);
  const today = new Date();
  if (isSameDay(due, today)) {
    return "Due Today";
  }
  const month = MONTH_ABBREVIATIONS[due.getMonth()];
  const day = String(due.getDate()).padStart(2, "0");
  return `Due ${month} ${day}`;
}

interface SectionHeaderProps {
  label: string;
}

function SectionHeader({ label }: SectionHeaderProps): React.ReactElement {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{label}</Text>
    </View>
  );
}

interface EmptyStateProps {
  message: string;
}

function EmptyState({ message }: EmptyStateProps): React.ReactElement {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateText}>{message}</Text>
    </View>
  );
}

interface TaskCardProps {
  task: Task;
  onToggle: (taskId: string) => void;
  onPress: (taskId: string) => void;
  isOverdue?: boolean;
}

function TaskCard({
  task,
  onToggle,
  onPress,
  isOverdue,
}: TaskCardProps): React.ReactElement {
  const dueColor = isOverdue ? colors.danger : colors.textMuted;

  return (
    <View style={[styles.card, isOverdue ? styles.cardOverdue : null]}>
      <View style={styles.cardRow}>
        <TouchableOpacity
          onPress={() => onToggle(task.id)}
          style={[
            styles.checkbox,
            task.isCompleted ? styles.checkboxChecked : styles.checkboxUnchecked,
          ]}
          activeOpacity={0.7}
        >
          {task.isCompleted ? <Text style={styles.checkmark}>✓</Text> : null}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cardPressable}
          onPress={() => onPress(task.id)}
          activeOpacity={0.7}
        >
          <View style={styles.cardMiddle}>
            <Text
              style={[
                styles.taskTitle,
                task.isCompleted ? styles.taskTitleCompleted : null,
              ]}
            >
              {task.title}
            </Text>
            <Text style={[styles.dueDate, { color: dueColor }]}>
              {formatDueDate(task.dueDate)}
            </Text>
          </View>

          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function getOfflineFromNetInfo(state: NetInfoState): boolean {
  return state.isConnected === false || state.isInternetReachable === false;
}

type TasksScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Home"
>;

export function TasksScreen(): React.ReactElement {
  const navigation = useNavigation<TasksScreenNavigationProp>();
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [isBannerDismissed, setIsBannerDismissed] = useState<boolean>(false);
  const queryClient = useQueryClient();

  const tasksQuery = useQuery({
    queryKey: ["tasks"],
    queryFn: () => getTasks({ page: 1, limit: 20 }),
  });

  const toggleMutation = useMutation({
    mutationFn: async (vars: { taskId: string; completed: boolean }) => setTaskCompleted(vars.taskId, vars.completed),
    onSuccess: (updated) => {
      queryClient.setQueryData<Task[]>(["tasks"], (prev) => {
        if (!prev) return prev;
        return prev.map((t) => (t.id === updated.id ? updated : t));
      });
    },
  });

  const tasks = tasksQuery.data ?? [];
  console.log("Home Screen tasks List--->>>", tasks);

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

  const handleToggle = (taskId: string): void => {
    const current = tasks.find((t) => t.id === taskId);
    if (!current) return;
    toggleMutation.mutate({ taskId, completed: !current.isCompleted });
  };

  const handleOpenTask = (taskId: string): void => {
    navigation.navigate("TaskDetail", { taskId });
  };

  const handleRefresh = (): void => {
    void tasksQuery.refetch();
  };

  const handleCreateTask = (): void => {
    console.log("Navigate to CreateTask");
    navigation.navigate("CreateTask");
  };

  const handleDismissOffline = (): void => {
    setIsBannerDismissed(true);
  };

  const showOfflineBanner = isOffline && !isBannerDismissed;

  const today = startOfDay(new Date());

  const todayTasks = tasks.filter((t) =>
    isSameDay(new Date(t.dueDate), today)
  );

  const upcomingTasks = tasks.filter((t) => {
    const due = startOfDay(new Date(t.dueDate));
    return due.getTime() > today.getTime() && !t.isCompleted;
  });

  const overdueTasks = tasks.filter((t) => {
    const due = startOfDay(new Date(t.dueDate));
    return due.getTime() < today.getTime() && !t.isCompleted;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Tasks</Text>
        <Text style={styles.headerSubtitle}>
          {todayTasks.length} tasks today
        </Text>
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
            refreshing={tasksQuery.isFetching}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        <SectionHeader label="TODAY" />
        {todayTasks.length === 0 ? (
          <EmptyState message="No tasks for today 🎉" />
        ) : (
          todayTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onPress={handleOpenTask}
            />
          ))
        )}

        {upcomingTasks.length > 0 ? (
          <>
            <SectionHeader label="UPCOMING" />
            {upcomingTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onPress={handleOpenTask}
              />
            ))}
          </>
        ) : null}

        {overdueTasks.length > 0 ? (
          <>
            <SectionHeader label="OVERDUE" />
            {overdueTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onPress={handleOpenTask}
                isOverdue
              />
            ))}
          </>
        ) : null}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={handleCreateTask}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

export default TasksScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.surface,
    paddingTop: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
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
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 100,
  },
  sectionHeader: {
    marginTop: 20,
    marginBottom: 8,
  },
  sectionHeaderText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: colors.textMuted,
    textTransform: "uppercase",
  },
  emptyState: {
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyStateText: {
    fontSize: 14,
    color: colors.textPlaceholder,
    textAlign: "center",
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    ...Platform.select({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardOverdue: {
    borderLeftWidth: 3,
    borderLeftColor: colors.danger,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxUnchecked: {
    borderWidth: 2,
    borderColor: colors.borderUnchecked,
    backgroundColor: colors.surface,
  },
  checkboxChecked: {
    backgroundColor: colors.success,
    borderColor: colors.success,
    borderWidth: 2,
  },
  checkmark: {
    fontSize: 13,
    color: colors.white,
    fontWeight: "700",
    textAlign: "center",
  },
  cardPressable: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  cardMiddle: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.textDefault,
  },
  taskTitleCompleted: {
    textDecorationLine: "line-through",
    color: colors.textMuted,
  },
  dueDate: {
    marginTop: 3,
    fontSize: 12,
  },
  chevron: {
    fontSize: 20,
    color: colors.borderUnchecked,
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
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
