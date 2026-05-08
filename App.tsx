import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import "react-native-gesture-handler";
import { NavigationContainer } from "@react-navigation/native";
import * as SplashScreen from "expo-splash-screen";
import { AppProviders } from "./src/app/AppProviders";
import { RootNavigator } from "./src/app/navigation/RootNavigator";
import { useAuthToken } from "./src/auth/auth.store";

SplashScreen.preventAutoHideAsync().catch(() => {
  // ignore: might already be prevented
});

export default function App() {
  // Reads synchronously from MMKV; this ensures we decide Login vs Home
  // before hiding the native splash screen.
  const _token = useAuthToken();

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {
      // ignore
    });
  }, [_token]);

  return (
    <AppProviders>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
      <StatusBar style="auto" />
    </AppProviders>
  );
}
