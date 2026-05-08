import React from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import { getLast7Days, type Habit } from "../../utils/habitUtils";
import { colors } from "../../theme/colors";

interface WeekGridProps {
  habit: Habit;
}

const SCREEN_WIDTH = Dimensions.get("window").width;
const COLUMN_WIDTH = (SCREEN_WIDTH - 32 - 16) / 7;

export function WeekGrid({ habit }: WeekGridProps): React.ReactElement {
  const days = getLast7Days(habit);

  return (
    <View style={styles.row}>
      {days.map((day) => {
        const dotStyle = day.isCompleted
          ? styles.dotCompleted
          : day.isToday
            ? styles.dotToday
            : styles.dotIdle;

        const labelStyle = day.isToday ? styles.labelToday : styles.labelIdle;

        return (
          <View
            key={day.dateStr || `pad-${day.label}`}
            style={[styles.column, { width: COLUMN_WIDTH }]}
          >
            <Text style={[styles.label, labelStyle]}>{day.label}</Text>
            <View style={[styles.dot, dotStyle]}>
              {day.isCompleted ? (
                <Text style={styles.checkmark}>✓</Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

export default WeekGrid;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 8,
  },
  column: {
    alignItems: "center",
    gap: 4,
  },
  label: {
    fontSize: 10,
    textAlign: "center",
  },
  labelIdle: {
    color: colors.textMuted,
  },
  labelToday: {
    color: colors.primary,
    fontWeight: "600",
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  dotCompleted: {
    backgroundColor: colors.success,
  },
  dotToday: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  dotIdle: {
    backgroundColor: colors.divider,
  },
  checkmark: {
    fontSize: 13,
    color: colors.white,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 28,
  },
});
