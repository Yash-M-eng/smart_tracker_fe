import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/colors";

interface StatCardProps {
  emoji: string;
  value: string | number;
  label: string;
  accent: string;
}

export function StatCard({
  emoji,
  value,
  label,
  accent,
}: StatCardProps): React.ReactElement {
  return (
    <View style={styles.card}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={[styles.value, { color: accent }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

export default StatCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  emoji: {
    fontSize: 26,
    marginBottom: 6,
  },
  value: {
    fontSize: 24,
    fontWeight: "700",
  },
  label: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 3,
    textAlign: "center",
  },
});
