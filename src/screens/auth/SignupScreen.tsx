import React, { useMemo, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMutation } from "@tanstack/react-query";
import type { RootStackParamList } from "../../app/navigation/types";
import { signup } from "../../auth/auth.api";
import { PasswordStrengthIndicator } from "../../components/PasswordStrengthIndicator";

type Props = NativeStackScreenProps<RootStackParamList, "Signup">;

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function SignupScreen({ navigation }: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<{ fullName?: boolean; email?: boolean; password?: boolean; confirmPassword?: boolean }>({});

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!fullName.trim()) e.fullName = "Full name is required";
    if (!email.trim()) e.email = "Email is required";
    else if (!isEmail(email)) e.email = "Enter a valid email";
    if (password.length < 8) e.password = "Password must be at least 8 characters";
    if (confirmPassword !== password) e.confirmPassword = "Passwords do not match";
    return e;
  }, [fullName, email, password, confirmPassword]);

  const canSubmit = Object.keys(errors).length === 0;
  const showFullNameError = submitted || touched.fullName;
  const showEmailError = submitted || touched.email;
  const showPasswordError = submitted || touched.password;
  const showConfirmPasswordError = submitted || touched.confirmPassword;

  const mutation = useMutation({
    mutationFn: () => {
      const payload = { fullName: fullName.trim(), email: email.trim(), password };
      if (__DEV__) {
        // eslint-disable-next-line no-console
        console.log("[signup payload]", { ...payload, password: payload.password});
      }
      return signup(payload);
    },
    onSuccess: () => {
      navigation.replace("EmailVerification", { email: email.trim() });
    },
    onError: (err: unknown) => {
      console.log("1 --->>> onError err", (err as Error)?.message);
      const message = err instanceof Error ? err.message : "Please try again";
      console.log("Signup failed", err, "--->>>", message);
      Alert.alert("Signup failed", message);
    },
  });

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <Field
          label="Full Name"
          value={fullName}
          onChangeText={setFullName}
          placeholder="John Doe"
          autoCapitalize="words"
          onBlur={() => setTouched((t) => ({ ...t, fullName: true }))}
          error={showFullNameError ? errors.fullName : undefined}
        />
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="john@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          error={showEmailError ? errors.email : undefined}
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
          autoCapitalize="none"
          onBlur={() => setTouched((t) => ({ ...t, password: true }))}
          error={showPasswordError ? errors.password : undefined}
        />
        <PasswordStrengthIndicator password={password} />
        <Field
          label="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="••••••••"
          secureTextEntry
          autoCapitalize="none"
          onBlur={() => setTouched((t) => ({ ...t, confirmPassword: true }))}
          error={showConfirmPasswordError ? errors.confirmPassword : undefined}
        />

        <TouchableOpacity
          onPress={() => {
            setSubmitted(true);
            if (!canSubmit) return;
            mutation.mutate();
          }}
          disabled={!canSubmit || mutation.isPending}
          activeOpacity={0.9}
          style={[styles.button, (!canSubmit || mutation.isPending) && styles.buttonDisabled]}
        >
          {mutation.isPending ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Create account</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.replace("Login")} style={styles.linkBtn} activeOpacity={0.8}>
          <Text style={styles.linkText}>Already have an account? Log in</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function Field(
  props: {
    label: string;
    value: string;
    onChangeText: (v: string) => void;
    placeholder?: string;
    secureTextEntry?: boolean;
    keyboardType?: "default" | "email-address";
    autoCapitalize?: "none" | "words" | "sentences" | "characters";
    onBlur?: () => void;
    error?: string;
  } & { testID?: string }
) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{props.label}</Text>
      <TextInput
        testID={props.testID}
        value={props.value}
        onChangeText={props.onChangeText}
        onBlur={props.onBlur}
        placeholder={props.placeholder}
        secureTextEntry={props.secureTextEntry}
        keyboardType={props.keyboardType}
        autoCapitalize={props.autoCapitalize}
        autoCorrect={false}
        style={[styles.input, props.error ? styles.inputError : null]}
      />
      {props.error ? <Text style={styles.errorText}>{props.error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#0B1220", padding: 20, justifyContent: "center" },
  card: { backgroundColor: "white", borderRadius: 16, padding: 16 },
  field: { marginBottom: 12 },
  label: { fontSize: 13, fontWeight: "600", marginBottom: 6, color: "#111827" },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    fontSize: 14,
    backgroundColor: "white",
  },
  inputError: { borderColor: "#ef4444" },
  errorText: { marginTop: 6, fontSize: 12, color: "#ef4444" },
  button: {
    marginTop: 12,
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: "white", fontWeight: "700", fontSize: 15 },
  linkBtn: { marginTop: 14, alignItems: "center" },
  linkText: { color: "#2563eb", fontWeight: "700" },
});

