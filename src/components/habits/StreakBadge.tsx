import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/colors";

export type StreakBadgeType = "current" | "longest";
export type StreakBadgeSize = "sm" | "md";

interface StreakBadgeProps {
  count: number;
  type: StreakBadgeType;
  size?: StreakBadgeSize;
}

export function StreakBadge({
  count,
  type,
  size = "md",
}: StreakBadgeProps): React.ReactElement {
  const isSmall = size === "sm";
  const horizontalPadding = isSmall ? 8 : 12;
  const verticalPadding = isSmall ? 3 : 5;
  const emojiSize = isSmall ? 11 : 14;
  const textSize = isSmall ? 11 : 13;

  const containerStyle = [
    styles.container,
    {
      paddingHorizontal: horizontalPadding,
      paddingVertical: verticalPadding,
      backgroundColor: type === "current" ? colors.warningBg : colors.longestBg,
    },
  ];

  const textColor = type === "current" ? colors.warningText : colors.longestText;

  const label =
    type === "current"
      ? count === 0
        ? "No streak"
        : `${count} day streak`
      : `Best: ${count} days`;

  const emoji = type === "current" ? "🔥" : "🏆";

  return (
    <View style={containerStyle}>
      <Text style={{ fontSize: emojiSize }}>{emoji}</Text>
      <Text
        style={{
          fontSize: textSize,
          fontWeight: "600",
          color: textColor,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export default StreakBadge;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 20,
  },
});
