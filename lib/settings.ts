import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, updateDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

const KEYS = {
  weightUnit: "settings_weightUnit",
  restTimerSound: "settings_restTimerSound",
  notifications: "settings_notifications",
};

export type WeightUnit = "KG" | "LB";

export async function getWeightUnit(): Promise<WeightUnit> {
  const val = await AsyncStorage.getItem(KEYS.weightUnit);
  return (val as WeightUnit) || "KG";
}

export async function setWeightUnit(unit: WeightUnit): Promise<void> {
  await AsyncStorage.setItem(KEYS.weightUnit, unit);
  const user = auth.currentUser;
  if (user) {
    await updateDoc(doc(db, "users", user.uid), { weightUnit: unit }).catch(() => {});
  }
}

export async function getRestTimerSound(): Promise<boolean> {
  const val = await AsyncStorage.getItem(KEYS.restTimerSound);
  return val === "true";
}

export async function setRestTimerSound(enabled: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.restTimerSound, enabled ? "true" : "false");
}

export async function getNotifications(): Promise<boolean> {
  const val = await AsyncStorage.getItem(KEYS.notifications);
  return val !== "false";
}

export async function setNotifications(enabled: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.notifications, enabled ? "true" : "false");
}

export function kgToLb(kg: number): number {
  return Math.round(kg * 2.20462 * 10) / 10;
}

export function lbToKg(lb: number): number {
  return Math.round((lb / 2.20462) * 10) / 10;
}
