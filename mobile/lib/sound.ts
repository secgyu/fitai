import { Platform, Vibration } from "react-native";
import { getRestTimerSound } from "./settings";

export async function playRestTimerEndSound(): Promise<void> {
  const enabled = await getRestTimerSound();
  if (!enabled) return;

  if (Platform.OS === "ios" || Platform.OS === "android") {
    Vibration.vibrate([0, 300, 200, 300]);
  }
}
