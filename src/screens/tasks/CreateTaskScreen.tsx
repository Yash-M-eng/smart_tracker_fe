import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { RootStackParamList } from "../../app/navigation/types";
import { colors } from "../../theme/colors";
import { createTask } from "../../tasks/tasks.api";

interface TaskForm {
  title: string;
  description: string;
  dueDate: Date;
}

interface ValidationErrors {
  title?: string;
  dueDate?: string;
}

type FocusedField = "title" | "description" | null;

type CreateTaskNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "CreateTask"
>;

function formatDueDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function CreateTaskScreen(): React.ReactElement {
  const navigation = useNavigation<CreateTaskNavigationProp>();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [dueDate, setDueDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [focusedField, setFocusedField] = useState<FocusedField>(null);

  const mutation = useMutation({
    mutationFn: () =>
      createTask({
        title: title.trim(),
        description: description.trim(),
        dueDate: dueDate.toISOString(),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["tasks"] });
      handleClose();
    },
  });

  const handleClose = (): void => {
    console.log("Navigate back / close modal");
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const handleSubmit = (): void => {
    const newErrors: ValidationErrors = {};
    if (!title.trim()) {
      newErrors.title = "Task title is required";
    }
    if (!dueDate) {
      newErrors.dueDate = "Please select a due date";
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    mutation.mutate();
  };

  const handleDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date
  ): void => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (event.type === "set" && selectedDate) {
      setDueDate(selectedDate);
      if (Platform.OS === "ios") {
        setShowDatePicker(false);
      }
    }
  };

  const titleBorderColor = errors.title
    ? colors.danger
    : focusedField === "title"
      ? colors.primary
      : colors.border;

  const descriptionBorderColor =
    focusedField === "description" ? colors.primary : colors.border;

  const dueDateBorderColor = errors.dueDate ? colors.danger : colors.border;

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
            <Text style={styles.headerTitle}>New Task</Text>
            <TouchableOpacity
              onPress={handleClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Task title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              onFocus={() => setFocusedField("title")}
              onBlur={() => setFocusedField(null)}
              placeholder="What needs to be done?"
              placeholderTextColor={colors.textPlaceholder}
              autoFocus
              style={[styles.input, { borderColor: titleBorderColor }]}
            />
            {errors.title ? (
              <Text style={styles.errorText}>{errors.title}</Text>
            ) : null}
          </View>

          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Description</Text>
              <Text style={styles.labelOptional}>(optional)</Text>
            </View>
            <TextInput
              value={description}
              onChangeText={setDescription}
              onFocus={() => setFocusedField("description")}
              onBlur={() => setFocusedField(null)}
              placeholder="Add a description..."
              placeholderTextColor={colors.textPlaceholder}
              multiline
              textAlignVertical="top"
              style={[
                styles.textArea,
                { borderColor: descriptionBorderColor },
              ]}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Due date</Text>
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}
              style={[
                styles.dateInput,
                { borderColor: dueDateBorderColor },
              ]}
            >
              <Text
                style={[
                  styles.dateText,
                  !dueDate ? styles.datePlaceholder : null,
                ]}
              >
                {dueDate ? formatDueDate(dueDate) : "Select a date"}
              </Text>
              <Text style={styles.dateIcon}>📅</Text>
            </TouchableOpacity>
            {errors.dueDate ? (
              <Text style={styles.errorText}>{errors.dueDate}</Text>
            ) : null}
            {showDatePicker ? (
              <DateTimePicker
                value={dueDate}
                mode="date"
                minimumDate={new Date()}
                onChange={handleDateChange}
              />
            ) : null}
          </View>

          <View style={styles.divider} />

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleClose}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.saveButton,
                { opacity: mutation.isPending ? 0.7 : 1 },
              ]}
              onPress={handleSubmit}
              disabled={mutation.isPending}
              activeOpacity={0.85}
            >
              {mutation.isPending ? (
                <ActivityIndicator color={colors.white} size="small" />
              ) : (
                <Text style={styles.saveText}>Save Task</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

export default CreateTaskScreen;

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
  field: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textLabel,
    marginBottom: 6,
  },
  labelOptional: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 6,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    color: colors.textDefault,
    backgroundColor: colors.surfaceMuted,
  },
  textArea: {
    height: 80,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingTop: 12,
    fontSize: 15,
    color: colors.textDefault,
    backgroundColor: colors.surfaceMuted,
    textAlignVertical: "top",
  },
  dateInput: {
    height: 48,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surfaceMuted,
  },
  dateText: {
    fontSize: 15,
    color: colors.textDefault,
  },
  datePlaceholder: {
    color: colors.textPlaceholder,
  },
  dateIcon: {
    fontSize: 16,
  },
  errorText: {
    fontSize: 12,
    color: colors.danger,
    marginTop: 4,
  },
  divider: {
    marginVertical: 24,
    height: 1,
    backgroundColor: colors.divider,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.textSecondary,
  },
  saveButton: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.white,
  },
});
