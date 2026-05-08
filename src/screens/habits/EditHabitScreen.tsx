import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Alert } from "react-native";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { RootStackParamList } from "../../app/navigation/types";
import type { Habit } from "../../utils/habitUtils";
import { HabitForm } from "../../components/habits/HabitForm";
import { colors } from "../../theme/colors";
import { deleteHabit, updateHabit } from "../../habits/habits.api";

type EditHabitNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "EditHabit"
>;

type EditHabitRouteProp = RouteProp<RootStackParamList, "EditHabit">;

export function EditHabitScreen(): React.ReactElement {
  const navigation = useNavigation<EditHabitNavigationProp>();
  const route = useRoute<EditHabitRouteProp>();
  const { habitId } = route.params;
  const queryClient = useQueryClient();

  const [habit, setHabit] = useState<Habit | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const cached = queryClient.getQueryData<Habit[]>(["habits"]);
    setHabit(cached?.find((h) => h.id === habitId) ?? null);
  }, [habitId]);

  const updateMutation = useMutation({
    mutationFn: (vars: { title: string; description: string }) =>
      updateHabit(habitId, { title: vars.title.trim(), description: vars.description.trim(), frequency: "daily" }),
    onSuccess: (updated) => {
      setIsSubmitting(false);
      queryClient.setQueryData<Habit[]>(["habits"], (prev) => prev?.map((h) => (h.id === updated.id ? updated : h)) ?? prev);
      handleClose();
    },
    onError: (err) => {
      setIsSubmitting(false);
      Alert.alert("Update failed", err instanceof Error ? err.message : "Please try again");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteHabit(habitId),
    onSuccess: () => {
      queryClient.setQueryData<Habit[]>(["habits"], (prev) => prev?.filter((h) => h.id !== habitId) ?? prev);
      navigation.popTo("Home");
    },
    onError: (err) => {
      Alert.alert("Delete failed", err instanceof Error ? err.message : "Please try again");
    },
  });

  const handleClose = (): void => {
    console.log("Close EditHabit");
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const handleDelete = (): void => {
    if (!habit) {
      handleClose();
      return;
    }
    if (deleteMutation.isPending) return;
    deleteMutation.mutate();
  };

  const handleSubmit = (title: string, description: string): void => {
    if (!habit) {
      handleClose();
      return;
    }
    setIsSubmitting(true);
    updateMutation.mutate({ title, description });
  };

  return (
    <View style={styles.root}>
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={handleClose}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.kavWrapper}
      >
        <View style={styles.sheet}>
          <View style={styles.dragHandle} />

          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Edit Habit</Text>
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={handleDelete}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.deleteHeaderText}>Delete</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleClose}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <HabitForm
              key={habit?.id ?? "loading"}
              initialTitle={habit?.title}
              initialDescription={habit?.description}
              submitLabel="Update Habit"
              isSubmitting={isSubmitting}
              showDeleteButton={false}
              onCancel={handleClose}
              onSubmit={handleSubmit}
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

export default EditHabitScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "transparent",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.modalBackdrop,
  },
  kavWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: "92%",
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginTop: 12,
    marginBottom: 20,
    alignSelf: "center",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  deleteHeaderText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.danger,
  },
  closeIcon: {
    fontSize: 20,
    color: colors.textMuted,
  },
});
