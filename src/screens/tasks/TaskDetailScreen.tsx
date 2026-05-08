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
import { tasksStore, type Task } from "../../tasks/tasks.store";
import { colors } from "../../theme/colors";
import { deleteTask, setTaskCompleted } from "../../tasks/tasks.api";

const FALLBACK_TASK: Task = {
  id: "1",
  title: "Review project proposal",
  description:
    "Go through the Q3 proposal doc and leave comments on each section before the team meeting.",
  dueDate: new Date().toISOString(),
  isCompleted: false,
  createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  updatedAt: new Date().toISOString(),
};

type TaskDetailNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "TaskDetail"
>;

type TaskDetailRouteProp = RouteProp<RootStackParamList, "TaskDetail">;

function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function isOverdue(task: Task): boolean {
  if (task.isCompleted) {
    return false;
  }
  return startOfDay(new Date(task.dueDate)).getTime() < startOfDay(new Date()).getTime();
}

function formatLongDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function TaskDetailScreen(): React.ReactElement {
  const navigation = useNavigation<TaskDetailNavigationProp>();
  const route = useRoute<TaskDetailRouteProp>();
  const { taskId } = route.params;
  const queryClient = useQueryClient();

  const [task, setTask] = useState<Task | null>(null);

  const completeMutation = useMutation({
    mutationFn: (completed: boolean) => setTaskCompleted(taskId, completed),
    onSuccess: (updated) => {
      queryClient.setQueryData<Task[]>(["tasks"], (prev) => {
        if (!prev) return prev;
        return prev.map((t) => (t.id === updated.id ? updated : t));
      });
      setTask(updated);
    },
    onError: (err) => {
      Alert.alert("Update failed", err instanceof Error ? err.message : "Please try again");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteTask(taskId),
    onSuccess: () => {
      queryClient.setQueryData<Task[]>(["tasks"], (prev) => prev?.filter((t) => t.id !== taskId) ?? prev);
      if (navigation.canGoBack()) navigation.goBack();
    },
    onError: (err) => {
      Alert.alert("Delete failed", err instanceof Error ? err.message : "Please try again");
    },
  });

  useFocusEffect(
    useCallback(() => {
      const cached = queryClient.getQueryData<Task[]>(["tasks"]);
      const found = cached?.find((t) => t.id === taskId) ?? tasksStore.getById(taskId) ?? FALLBACK_TASK;
      setTask(found);
    }, [taskId])
  );

  const currentTask = task ?? FALLBACK_TASK;
  const overdue = isOverdue(currentTask);

  const handleBack = (): void => {
    console.log("Go back to TaskList");
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const handleEdit = (): void => {
    console.log("Navigate to TaskEditScreen with taskId:", currentTask.id);
    navigation.navigate("TaskEdit", { taskId: currentTask.id });
  };

  const handleToggleComplete = (): void => {
    if (completeMutation.isPending) return;
    completeMutation.mutate(!currentTask.isCompleted);
  };

  const handleDelete = (): void => {
    if (deleteMutation.isPending) return;
    deleteMutation.mutate();
  };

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
        <Text style={styles.headerTitle}>Task Detail</Text>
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
        {currentTask.isCompleted ? (
          <View style={[styles.statusBanner, styles.statusBannerCompleted]}>
            <Text style={styles.statusBannerCompletedIcon}>✓</Text>
            <Text style={styles.statusBannerCompletedLabel}>Completed</Text>
            {currentTask.completedAt ? (
              <Text style={styles.statusBannerCompletedDate}>
                on {formatShortDate(currentTask.completedAt)}
              </Text>
            ) : null}
          </View>
        ) : overdue ? (
          <View style={[styles.statusBanner, styles.statusBannerOverdue]}>
            <Text style={styles.statusBannerOverdueIcon}>⚠</Text>
            <Text style={styles.statusBannerOverdueLabel}>Overdue</Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <Text
            style={[
              styles.cardTitle,
              currentTask.isCompleted ? styles.cardTitleCompleted : null,
            ]}
          >
            {currentTask.title}
          </Text>

          {currentTask.description && currentTask.description.length > 0 ? (
            <Text style={styles.description}>{currentTask.description}</Text>
          ) : (
            <Text style={styles.descriptionEmpty}>No description added</Text>
          )}

          <View style={styles.divider} />

          <View style={styles.metaRow}>
            <Text style={styles.metaIcon}>📅</Text>
            <Text style={styles.metaLabel}>Due Date</Text>
            <Text
              style={[
                styles.metaValue,
                overdue ? styles.metaValueOverdue : null,
              ]}
            >
              {formatLongDate(currentTask.dueDate)}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.metaIcon}>🔘</Text>
            <Text style={styles.metaLabel}>Status</Text>
            <View
              style={[
                styles.statusPill,
                currentTask.isCompleted
                  ? styles.statusPillCompleted
                  : styles.statusPillPending,
              ]}
            >
              <Text
                style={[
                  styles.statusPillText,
                  currentTask.isCompleted
                    ? styles.statusPillTextCompleted
                    : styles.statusPillTextPending,
                ]}
              >
                {currentTask.isCompleted ? "Completed" : "Pending"}
              </Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.metaIcon}>🕐</Text>
            <Text style={styles.metaLabel}>Created</Text>
            <Text style={styles.metaValue}>
              {formatLongDate(currentTask.createdAt)}
            </Text>
          </View>
        </View>

        {currentTask.isCompleted ? (
          <TouchableOpacity
            style={styles.markIncompleteButton}
            onPress={handleToggleComplete}
            activeOpacity={0.85}
          >
            <Text style={styles.markIncompleteText}>Mark as Incomplete</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.markCompleteButton}
            onPress={handleToggleComplete}
            activeOpacity={0.85}
          >
            <Text style={styles.markCompleteText}>Mark as Complete ✓</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDelete}
          activeOpacity={0.85}
        >
          <Text style={styles.deleteText}>Delete Task</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

export default TaskDetailScreen;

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
    color: colors.primary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
  },
  statusBannerCompleted: {
    backgroundColor: colors.successBg,
    borderLeftWidth: 4,
    borderLeftColor: colors.success,
  },
  statusBannerCompletedIcon: {
    fontSize: 16,
    color: colors.success,
  },
  statusBannerCompletedLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.successText,
  },
  statusBannerCompletedDate: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  statusBannerOverdue: {
    backgroundColor: colors.dangerBg,
    borderLeftWidth: 4,
    borderLeftColor: colors.danger,
  },
  statusBannerOverdueIcon: {
    fontSize: 16,
    color: colors.danger,
  },
  statusBannerOverdueLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.dangerText,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 16,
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
  cardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.textPrimary,
    lineHeight: 30,
  },
  cardTitleCompleted: {
    textDecorationLine: "line-through",
    color: colors.textMuted,
  },
  description: {
    marginTop: 12,
    fontSize: 15,
    color: colors.textBody,
    lineHeight: 22,
  },
  descriptionEmpty: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textPlaceholder,
    fontStyle: "italic",
  },
  divider: {
    marginVertical: 16,
    height: 1,
    backgroundColor: colors.divider,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  metaIcon: {
    fontSize: 16,
  },
  metaLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    width: 90,
  },
  metaValue: {
    fontSize: 13,
    color: colors.textDefault,
  },
  metaValueOverdue: {
    color: colors.danger,
    fontWeight: "500",
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  statusPillCompleted: {
    backgroundColor: colors.successBg,
  },
  statusPillPending: {
    backgroundColor: colors.warningBg,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: "500",
  },
  statusPillTextCompleted: {
    color: colors.successText,
  },
  statusPillTextPending: {
    color: colors.warningText,
  },
  markCompleteButton: {
    height: 52,
    backgroundColor: colors.success,
    borderRadius: 14,
    marginHorizontal: 16,
    marginTop: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  markCompleteText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.white,
  },
  markIncompleteButton: {
    height: 52,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginHorizontal: 16,
    marginTop: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  markIncompleteText: {
    fontSize: 16,
    fontWeight: "500",
    color: colors.textSecondary,
  },
  deleteButton: {
    height: 52,
    backgroundColor: colors.dangerBg,
    borderRadius: 14,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteText: {
    fontSize: 16,
    fontWeight: "500",
    color: colors.danger,
  },
});
