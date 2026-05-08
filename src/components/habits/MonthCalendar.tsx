import React from "react";
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  getMonthDays,
  toDateString,
  type Habit,
  type MonthDayCell,
} from "../../utils/habitUtils";
import { colors } from "../../theme/colors";

interface MonthCalendarProps {
  habit: Habit;
  year: number;
  month: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

const SCREEN_WIDTH = Dimensions.get("window").width;
const CELL_WIDTH = (SCREEN_WIDTH - 64) / 7;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export function MonthCalendar({
  habit,
  year,
  month,
  onPrevMonth,
  onNextMonth,
}: MonthCalendarProps): React.ReactElement {
  const days = getMonthDays(habit, year, month);
  const todayStr = toDateString(new Date());
  const now = new Date();
  const isCurrentMonth =
    year === now.getFullYear() && month === now.getMonth();

  return (
    <View>
      <View style={styles.headerRow}>
        <TouchableOpacity
          onPress={onPrevMonth}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.navArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthLabel}>
          {MONTH_NAMES[month]} {year}
        </Text>
        <TouchableOpacity
          onPress={onNextMonth}
          disabled={isCurrentMonth}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text
            style={[
              styles.navArrow,
              isCurrentMonth ? styles.navArrowDisabled : null,
            ]}
          >
            ›
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.weekdayRow}>
        {WEEKDAY_LABELS.map((label, idx) => (
          <Text key={`weekday-${idx}`} style={styles.weekdayLabel}>
            {label}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {days.map((cell, idx) => (
          <MonthCell
            key={cell.dateStr || `pad-${idx}`}
            cell={cell}
            todayStr={todayStr}
          />
        ))}
      </View>
    </View>
  );
}

interface MonthCellProps {
  cell: MonthDayCell;
  todayStr: string;
}

function MonthCell({ cell, todayStr }: MonthCellProps): React.ReactElement {
  if (!cell.isCurrentMonth) {
    return <View style={[styles.cell, { width: CELL_WIDTH }]} />;
  }

  const isToday = cell.dateStr === todayStr;
  const isFuture = cell.dateStr > todayStr;

  if (cell.isCompleted) {
    return (
      <View style={[styles.cell, { width: CELL_WIDTH }]}>
        <View style={styles.completedCircle}>
          <Text style={styles.completedDayText}>{cell.day}</Text>
        </View>
      </View>
    );
  }

  if (isToday) {
    return (
      <View style={[styles.cell, { width: CELL_WIDTH }]}>
        <View style={styles.todayCircle}>
          <Text style={styles.todayDayText}>{cell.day}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.cell, { width: CELL_WIDTH }]}>
      <Text
        style={[styles.dayText, isFuture ? styles.dayTextFuture : null]}
      >
        {cell.day}
      </Text>
    </View>
  );
}

export default MonthCalendar;

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  navArrow: {
    fontSize: 22,
    color: colors.textPrimary,
  },
  navArrowDisabled: {
    color: colors.borderUnchecked,
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  weekdayRow: {
    flexDirection: "row",
  },
  weekdayLabel: {
    flex: 1,
    textAlign: "center",
    fontSize: 11,
    fontWeight: "600",
    color: colors.textMuted,
    marginBottom: 8,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cell: {
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    fontSize: 13,
    color: colors.textDefault,
  },
  dayTextFuture: {
    color: colors.borderUnchecked,
  },
  completedCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.success,
    alignItems: "center",
    justifyContent: "center",
  },
  completedDayText: {
    color: colors.white,
    fontWeight: "600",
    fontSize: 13,
  },
  todayCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  todayDayText: {
    color: colors.primary,
    fontWeight: "600",
    fontSize: 13,
  },
});
