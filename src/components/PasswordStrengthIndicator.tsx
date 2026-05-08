import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { getPasswordStrength } from "../auth/passwordStrength";

export function PasswordStrengthIndicator(props: { password: string }) {
  const strength = getPasswordStrength(props.password);
  const pct = (strength.score / 4) * 100;

  const color =
    strength.score <= 1 ? "#ef4444" : strength.score === 2 ? "#f59e0b" : strength.score === 3 ? "#22c55e" : "#16a34a";

  return (
    <View style={styles.wrap}>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.label}>Password strength: {strength.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%", marginTop: 8 },
  track: { height: 8, backgroundColor: "#e5e7eb", borderRadius: 999, overflow: "hidden" },
  fill: { height: 8 },
  label: { marginTop: 6, fontSize: 12, color: "#6b7280" },
});

