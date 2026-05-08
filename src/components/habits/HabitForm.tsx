import React, { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import type { ValidationErrors } from "../../utils/habitUtils";
import { colors } from "../../theme/colors";

interface HabitFormProps {
  initialTitle?: string;
  initialDescription?: string;
  submitLabel: string;
  onSubmit: (title: string, description: string) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  showDeleteButton?: boolean;
  onDelete?: () => void;
}

type FocusedField = "title" | "description" | null;

export function HabitForm({
  initialTitle,
  initialDescription,
  submitLabel,
  onSubmit,
  onCancel,
  isSubmitting,
  showDeleteButton,
  onDelete,
}: HabitFormProps): React.ReactElement {
  const [title, setTitle] = useState<string>(initialTitle ?? "");
  const [description, setDescription] = useState<string>(
    initialDescription ?? ""
  );
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [focusedField, setFocusedField] = useState<FocusedField>(null);

  const handleSubmit = (): void => {
    const newErrors: ValidationErrors = {};
    if (!title.trim()) {
      newErrors.title = "Habit name is required";
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    onSubmit(title.trim(), description.trim());
  };

  const titleBorderColor = errors.title
    ? colors.danger
    : focusedField === "title"
      ? colors.primary
      : colors.border;

  const descriptionBorderColor =
    focusedField === "description" ? colors.primary : colors.border;

  return (
    <View style={styles.container}>
      <View style={styles.field}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>Habit name</Text>
        </View>
        <TextInput
          value={title}
          onChangeText={setTitle}
          onFocus={() => setFocusedField("title")}
          onBlur={() => setFocusedField(null)}
          placeholder="e.g. Morning meditation"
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
          placeholder="What is this habit about?"
          placeholderTextColor={colors.textPlaceholder}
          multiline
          textAlignVertical="top"
          style={[styles.textArea, { borderColor: descriptionBorderColor }]}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Frequency</Text>
        <View style={styles.frequencyRow}>
          <View style={styles.frequencyPill}>
            <Text style={styles.frequencyPillText}>Daily</Text>
          </View>
        </View>
        <Text style={styles.frequencyNote}>More frequencies coming soon</Text>
      </View>

      <View style={styles.divider} />

      {showDeleteButton ? (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => onDelete?.()}
          activeOpacity={0.85}
        >
          <Text style={styles.deleteText}>Delete Habit</Text>
        </TouchableOpacity>
      ) : null}

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={onCancel}
          activeOpacity={0.8}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.submitButton, { opacity: isSubmitting ? 0.7 : 1 }]}
          onPress={handleSubmit}
          disabled={isSubmitting}
          activeOpacity={0.85}
        >
          {isSubmitting ? (
            <ActivityIndicator color={colors.white} size="small" />
          ) : (
            <Text style={styles.submitText}>{submitLabel}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default HabitForm;

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  field: {},
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textLabel,
  },
  labelOptional: {
    fontSize: 12,
    color: colors.textMuted,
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
  errorText: {
    fontSize: 12,
    color: colors.danger,
    marginTop: 4,
  },
  frequencyRow: {
    flexDirection: "row",
  },
  frequencyPill: {
    backgroundColor: colors.longestBg,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  frequencyPillText: {
    color: colors.longestText,
    fontSize: 13,
    fontWeight: "500",
  },
  frequencyNote: {
    fontSize: 11,
    color: colors.textPlaceholder,
    marginTop: 6,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 8,
  },
  deleteButton: {
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.dangerBg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  deleteText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.danger,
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
  submitButton: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.white,
  },
});
