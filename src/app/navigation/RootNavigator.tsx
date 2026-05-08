import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import type { RootStackParamList } from "./types";
import { SignupScreen } from "../../screens/auth/SignupScreen";
import { EmailVerificationScreen } from "../../screens/auth/EmailVerificationScreen";
import { LoginScreen } from "../../screens/auth/LoginScreen";
import { MainTabs } from "./MainTabs";
import { CreateTaskScreen } from "../../screens/tasks/CreateTaskScreen";
import { TaskDetailScreen } from "../../screens/tasks/TaskDetailScreen";
import { TaskEditScreen } from "../../screens/tasks/TaskEditScreen";
import { HabitDetailScreen } from "../../screens/habits/HabitDetailScreen";
import { CreateHabitScreen } from "../../screens/habits/CreateHabitScreen";
import { EditHabitScreen } from "../../screens/habits/EditHabitScreen";
import { useAuthToken } from "../../auth/auth.store";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const token = useAuthToken();

  return (
    <Stack.Navigator>
      {token ? (
        <>
          <Stack.Screen name="Home" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen
            name="CreateTask"
            component={CreateTaskScreen}
            options={{
              presentation: "transparentModal",
              headerShown: false,
              animation: "slide_from_bottom",
              contentStyle: { backgroundColor: "transparent" },
            }}
          />
          <Stack.Screen name="TaskDetail" component={TaskDetailScreen} options={{ headerShown: false }} />
          <Stack.Screen
            name="TaskEdit"
            component={TaskEditScreen}
            options={{
              presentation: "transparentModal",
              headerShown: false,
              animation: "slide_from_bottom",
              contentStyle: { backgroundColor: "transparent" },
            }}
          />
          <Stack.Screen name="HabitDetail" component={HabitDetailScreen} options={{ headerShown: false }} />
          <Stack.Screen
            name="CreateHabit"
            component={CreateHabitScreen}
            options={{
              presentation: "transparentModal",
              headerShown: false,
              animation: "slide_from_bottom",
              contentStyle: { backgroundColor: "transparent" },
            }}
          />
          <Stack.Screen
            name="EditHabit"
            component={EditHabitScreen}
            options={{
              presentation: "transparentModal",
              headerShown: false,
              animation: "slide_from_bottom",
              contentStyle: { backgroundColor: "transparent" },
            }}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ title: "Log in" }} />
          <Stack.Screen name="Signup" component={SignupScreen} options={{ title: "Create account" }} />
          <Stack.Screen name="EmailVerification" component={EmailVerificationScreen} options={{ title: "Verify email" }} />
        </>
      )}
    </Stack.Navigator>
  );
}

