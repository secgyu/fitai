import { Colors } from "@/constants/theme";
import { Stack } from "expo-router";

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
        animation: "slide_from_right",
        gestureEnabled: true,
        gestureDirection: "horizontal",
      }}
    >
      <Stack.Screen name="goal" />
      <Stack.Screen name="level" />
      <Stack.Screen name="environment" />
      <Stack.Screen name="profile-setup" />
    </Stack>
  );
}
