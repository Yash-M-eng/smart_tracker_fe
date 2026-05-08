import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  getCompletionRate,
  isCompletedToday,
  type Habit,
} from "../../utils/habitUtils";
import { StreakBadge } from "./StreakBadge";
import { WeekGrid } from "./WeekGrid";
import { colors } from "../../theme/colors";

interface HabitCardProps {
  habit: Habit;
  onToggleToday: () => void;
  onPress: () => void;
}

export function HabitCard({
  habit,
  onToggleToday,
  onPress,
}: HabitCardProps): React.ReactElement {
  const completedToday = isCompletedToday(habit);
  const completionRate = getCompletionRate(habit);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.titleRow}>
        <Text style={styles.title} numberOfLines={2}>
          {habit.title}
        </Text>
        <StreakBadge count={habit.currentStreak} type="current" size="sm" />
      </View>

      <View style={styles.weekContainer}>
        <WeekGrid habit={habit} />
      </View>

      <View style={styles.bottomRow}>
        <Text style={styles.completionRateText}>
          {completionRate}% last 30 days
        </Text>
        <TouchableOpacity
          style={completedToday ? styles.doneButton : styles.markButton}
          onPress={onToggleToday}
          activeOpacity={0.85}
        >
          <Text
            style={completedToday ? styles.doneButtonText : styles.markButtonText}
          >
            {completedToday ? "✓ Done today" : "Mark done"}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

export default HabitCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    ...Platform.select({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
    flex: 1,
    marginRight: 8,
  },
  weekContainer: {
    marginTop: 10,
  },
  bottomRow: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  completionRateText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  markButton: {
    backgroundColor: colors.primary,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  markButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.white,
  },
  doneButton: {
    backgroundColor: colors.successBg,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  doneButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.successText,
  },
});
