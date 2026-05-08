import type { NavigatorScreenParams } from "@react-navigation/native";

export type MainTabsParamList = {
  Tasks: undefined;
  Habits: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  EmailVerification: { email: string };
  Home: NavigatorScreenParams<MainTabsParamList> | undefined;
  CreateTask: undefined;
  TaskDetail: { taskId: string };
  TaskEdit: { taskId: string };
  CreateHabit: undefined;
  HabitDetail: { habitId: string };
  EditHabit: { habitId: string };
};

