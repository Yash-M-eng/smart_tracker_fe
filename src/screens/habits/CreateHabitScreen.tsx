import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Alert } from "react-native";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { RootStackParamList } from "../../app/navigation/types";
import { HabitForm } from "../../components/habits/HabitForm";
import { colors } from "../../theme/colors";
import { createHabit } from "../../habits/habits.api";

type CreateHabitNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "CreateHabit"
>;

export function CreateHabitScreen(): React.ReactElement {
  const navigation = useNavigation<CreateHabitNavigationProp>();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleClose = (): void => {
    console.log("Close CreateHabit");
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const mutation = useMutation({
    mutationFn: (vars: { title: string; description: string }) =>
      createHabit({ title: vars.title.trim(), description: vars.description.trim(), frequency: "daily" }),
    onSuccess: () => {
      setIsSubmitting(false);
      void queryClient.invalidateQueries({ queryKey: ["habits"] });
      handleClose();
    },
    onError: (err) => {
      setIsSubmitting(false);
      Alert.alert("Create habit failed", err instanceof Error ? err.message : "Please try again");
    },
  });

  const handleSubmit = (title: string, description: string): void => {
    setIsSubmitting(true);
    mutation.mutate({ title, description });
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
            <Text style={styles.headerTitle}>New Habit</Text>
            <TouchableOpacity
              onPress={handleClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <HabitForm
              submitLabel="Save Habit"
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

export default CreateHabitScreen;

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
  closeIcon: {
    fontSize: 20,
    color: colors.textMuted,
  },
});
