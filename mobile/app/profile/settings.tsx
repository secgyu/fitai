import { useAlert } from "@/components/CustomAlert";
import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import {
  getNotifications,
  getRestTimerSound,
  getWeightUnit,
  setNotifications as saveNotifications,
  setRestTimerSound as saveRestTimerSound,
  setWeightUnit as saveWeightUnit,
  WeightUnit,
} from "@/lib/settings";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { deleteUser, sendPasswordResetEmail, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = auth.currentUser;
  const { showAlert } = useAlert();

  const [notifications, setNotifications] = useState(true);
  const [restTimerSound, setRestTimerSound] = useState(false);
  const [weightUnit, setWeightUnit] = useState<WeightUnit>("KG");
  const [displayName, setDisplayName] = useState("");
  const [photoURL, setPhotoURL] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName || "User");
    setPhotoURL(user.photoURL);

    (async () => {
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) {
        const data = snap.data();
        if (data.displayName) setDisplayName(data.displayName);
      }

      const unit = await getWeightUnit();
      setWeightUnit(unit);

      const soundEnabled = await getRestTimerSound();
      setRestTimerSound(soundEnabled);

      const notifEnabled = await getNotifications();
      setNotifications(notifEnabled);
    })();
  }, [user]);

  const handleToggleNotifications = async (val: boolean) => {
    setNotifications(val);
    await saveNotifications(val);
  };

  const handleToggleWeightUnit = async () => {
    const next: WeightUnit = weightUnit === "KG" ? "LB" : "KG";
    setWeightUnit(next);
    await saveWeightUnit(next);
  };

  const handleToggleRestTimerSound = async (val: boolean) => {
    setRestTimerSound(val);
    await saveRestTimerSound(val);
  };

  const handleChangePassword = () => {
    if (!user?.email) {
      showAlert("Error", "No email associated with this account.");
      return;
    }
    showAlert("Reset Password", `A password reset email will be sent to ${user.email}.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Send",
        onPress: async () => {
          try {
            await sendPasswordResetEmail(auth, user.email!);
            showAlert("Sent!", "Check your email for the password reset link.");
          } catch {
            showAlert("Error", "Failed to send password reset email. Please try again.");
          }
        },
      },
    ]);
  };

  const handleSignOut = () => {
    showAlert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          await signOut(auth);
          router.replace("/(auth)/welcome");
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    showAlert("Delete Account", "This action cannot be undone. All your data will be permanently deleted.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteUser(auth.currentUser!);
            router.replace("/(auth)/welcome");
          } catch {
            showAlert("Error", "Please log out and log back in before deleting your account.");
          }
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.profileCard}>
          {photoURL ? (
            <Image source={{ uri: photoURL }} style={styles.profileAvatar} />
          ) : (
            <View style={styles.profileAvatarPlaceholder}>
              <Ionicons name="person" size={24} color={Colors.textMuted} />
            </View>
          )}
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{displayName}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
            <TouchableOpacity onPress={() => router.push("/profile/edit")}>
              <Text style={styles.editProfileLink}>Edit Profile →</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionLabel}>PREFERENCES</Text>
        <View style={styles.sectionCard}>
          <View style={styles.settingsRow}>
            <View style={styles.settingsLeft}>
              <Ionicons name="notifications-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.settingsText}>Notifications</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={handleToggleNotifications}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Colors.white}
            />
          </View>
          <View style={styles.divider} />

          <View style={styles.settingsRow}>
            <View style={styles.settingsLeft}>
              <Ionicons name="scale-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.settingsText}>Weight Unit</Text>
            </View>
            <TouchableOpacity style={styles.unitBadge} onPress={handleToggleWeightUnit}>
              <Text style={styles.unitBadgeText}>{weightUnit}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.divider} />

          <View style={styles.settingsRow}>
            <View style={styles.settingsLeft}>
              <Ionicons name="globe-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.settingsText}>Language</Text>
            </View>
            <Text style={styles.settingsValue}>Korean</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.settingsRow}>
            <View style={styles.settingsLeft}>
              <Ionicons name="timer-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.settingsText}>Rest Timer Sound</Text>
            </View>
            <Switch
              value={restTimerSound}
              onValueChange={handleToggleRestTimerSound}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Colors.white}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>CONNECTED APPS</Text>
        <View style={styles.sectionCard}>
          <View style={styles.settingsRow}>
            <View style={styles.settingsLeft}>
              <View style={[styles.appIcon, { backgroundColor: Colors.google }]}>
                <Ionicons name="fitness-outline" size={14} color={Colors.white} />
              </View>
              <View>
                <Text style={styles.settingsText}>Google Fit</Text>
                <Text style={[styles.connectedText, { color: Colors.textMuted }]}>Coming Soon</Text>
              </View>
            </View>
            <Ionicons name="time-outline" size={22} color={Colors.textMuted} />
          </View>
          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.settingsRow}
            onPress={() => showAlert("Apple Health", "Apple Health integration is coming soon.")}
          >
            <View style={styles.settingsLeft}>
              <View style={[styles.appIcon, { backgroundColor: Colors.apple }]}>
                <Ionicons name="heart" size={14} color={Colors.white} />
              </View>
              <Text style={styles.settingsText}>Apple Health</Text>
            </View>
            <Text style={styles.connectLink}>Connect →</Text>
          </TouchableOpacity>
          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.settingsRow}
            onPress={() => showAlert("Galaxy Watch", "Galaxy Watch integration is coming soon.")}
          >
            <View style={styles.settingsLeft}>
              <View style={[styles.appIcon, { backgroundColor: Colors.textSecondary }]}>
                <Ionicons name="watch-outline" size={14} color={Colors.white} />
              </View>
              <Text style={styles.settingsText}>Galaxy Watch</Text>
            </View>
            <Text style={styles.connectLink}>Connect →</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <View style={styles.sectionCard}>
          <TouchableOpacity style={styles.settingsRow} onPress={handleChangePassword}>
            <Text style={styles.settingsText}>Change Password</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.settingsRow} onPress={() => router.push("/profile/privacy")}>
            <Text style={styles.settingsText}>Privacy Policy</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.settingsRow} onPress={() => router.push("/profile/terms")}>
            <Text style={styles.settingsText}>Terms of Service</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={20} color={Colors.error} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
          <Text style={styles.deleteText}>Delete Account</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>FITAI VERSION 1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.lg },
  headerTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.text },

  scrollContent: { paddingBottom: Spacing["3xl"] },

  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.xl,
  },
  profileAvatar: { width: 56, height: 56, borderRadius: 28 },
  profileAvatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
  },
  profileInfo: { flex: 1 },
  profileName: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.md, color: Colors.text },
  profileEmail: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textMuted, marginBottom: 4 },
  editProfileLink: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.xs, color: Colors.primary },

  sectionLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xxs,
    color: Colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: Spacing.sm,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.xl,
  },

  settingsRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 14 },
  settingsLeft: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
  settingsText: { fontFamily: Fonts.body.medium, fontSize: FontSizes.sm, color: Colors.text },
  settingsValue: { fontFamily: Fonts.body.medium, fontSize: FontSizes.sm, color: Colors.textSecondary },
  divider: { height: 1, backgroundColor: Colors.border },

  unitBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  unitBadgeText: { fontFamily: Fonts.body.bold, fontSize: FontSizes.xs, color: Colors.background },

  appIcon: { width: 32, height: 32, borderRadius: 8, justifyContent: "center", alignItems: "center" },
  connectedText: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.primary },
  connectLink: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.textSecondary },

  logoutButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.error,
    borderRadius: BorderRadius.md,
    paddingVertical: 14,
    marginBottom: Spacing.md,
  },
  logoutText: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.md, color: Colors.error },

  deleteButton: { alignItems: "center", marginBottom: Spacing.xl },
  deleteText: { fontFamily: Fonts.body.medium, fontSize: FontSizes.sm, color: Colors.textMuted },

  versionText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    textAlign: "center",
    letterSpacing: 1,
  },
});
