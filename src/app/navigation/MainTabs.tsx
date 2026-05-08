import React from "react";
import { Text } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import type { MainTabsParamList } from "./types";
import { TasksScreen } from "../../screens/tasks/TasksScreen";
import { HabitListScreen } from "../../screens/habits/HabitListScreen";
import { ProfileScreen } from "../../screens/profile/ProfileScreen";
import { colors } from "../../theme/colors";

const Tab = createBottomTabNavigator<MainTabsParamList>();

function tabIcon(glyph: string) {
  return ({ color, focused }: { color: string; focused: boolean }) => (
    <Text style={{ fontSize: focused ? 22 : 20, color }}>{glyph}</Text>
  );
}

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTitleStyle: { fontWeight: "800", color: colors.textDefault },
        tabBarActiveTintColor: colors.textDefault,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
      }}
    >
      <Tab.Screen
        name="Tasks"
        component={TasksScreen}
        options={{ tabBarIcon: tabIcon("\u2713"), headerShown: false }}
      />
      <Tab.Screen
        name="Habits"
        component={HabitListScreen}
        options={{ tabBarIcon: tabIcon("\u25CE"), headerShown: false }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: tabIcon("\u26AA"), headerShown: false }}
      />
    </Tab.Navigator>
  );
}
