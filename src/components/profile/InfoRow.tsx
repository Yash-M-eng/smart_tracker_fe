import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../../theme/colors";

interface InfoRowProps {
  icon: string;
  label: string;
  value: string;
  valueColor?: string;
  onPress?: () => void;
}

export function InfoRow({
  icon,
  label,
  value,
  valueColor,
  onPress,
}: InfoRowProps): React.ReactElement {
  const content = (
    <>
      <Text style={styles.icon}>{icon}</Text>
      <View style={styles.middle}>
        <Text style={styles.label}>{label}</Text>
        <Text
          style={[styles.value, { color: valueColor ?? colors.textDefault }]}
        >
          {value}
        </Text>
      </View>
      {onPress ? <Text style={styles.chevron}>{"\u203A"}</Text> : null}
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={styles.row}>{content}</View>;
}

export default InfoRow;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  icon: {
    fontSize: 18,
    width: 32,
  },
  middle: {
    flex: 1,
  },
  label: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 1,
  },
  value: {
    fontSize: 15,
    fontWeight: "500",
  },
  chevron: {
    fontSize: 18,
    color: colors.borderUnchecked,
  },
});
