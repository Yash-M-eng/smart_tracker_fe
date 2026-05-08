import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../app/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "EmailVerification">;

export function EmailVerificationScreen({ route, navigation }: Props) {
  const { email } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify your email</Text>
      <Text style={styles.text}>
        We sent a verification link to:
        {"\n"}
        <Text style={styles.email}>{email}</Text>
      </Text>
      <Text style={styles.text}>Open your inbox and tap the link to verify your account. Then come back here to log in.</Text>

      <TouchableOpacity
        onPress={() => navigation.replace("Login")}
        activeOpacity={0.9}
        style={styles.button}
      >
        <Text style={styles.buttonText}>Go to login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "white" },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  text: { fontSize: 14, color: "#374151", lineHeight: 20 },
  email: { fontWeight: "700" },
  button: {
    marginTop: 20,
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: { color: "white", fontWeight: "700", fontSize: 15 },
});

