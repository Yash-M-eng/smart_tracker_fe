import { Platform } from "react-native";

function normalizeBaseUrl(url: string) {
  // On Android emulator, "localhost" points to the emulator itself, not your Mac.
  // 10.0.2.2 routes to the host machine where `server 2` runs.
  if (Platform.OS === "android") {
    return url.replace("http://localhost", "http://10.0.2.2").replace("http://127.0.0.1", "http://10.0.2.2");
  }
  return url;
}

export const config = {
  apiBaseUrl: normalizeBaseUrl(process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://192.168.3.163:8080"),
};

