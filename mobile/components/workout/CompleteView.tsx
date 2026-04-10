import { Colors, Spacing } from "@/constants/theme";
import { Mood, SessionResult } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import { Router } from "expo-router";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { EdgeInsets } from "react-native-safe-area-context";
import { styles } from "@/constants/sessionStyles";

const MOODS: { key: Mood; icon: string; label: string }[] = [
  { key: "terrible", icon: "sad-outline", label: "Terrible" },
  { key: "bad", icon: "thumbs-down-outline", label: "Bad" },
  { key: "okay", icon: "hand-right-outline", label: "Okay" },
  { key: "good", icon: "flame-outline", label: "Good" },
  { key: "great", icon: "trophy-outline", label: "Great" },
];

interface CompleteViewProps {
  insets: EdgeInsets;
  router: Router;
  formatTime: (s: number) => string;
  elapsedSeconds: number;
  sessionResult: SessionResult;
  mood: Mood | undefined;
  setMood: React.Dispatch<React.SetStateAction<Mood | undefined>>;
  saving: boolean;
  handleSaveSession: () => void;
}

export default function CompleteView({
  insets,
  router,
  formatTime,
  elapsedSeconds,
  sessionResult,
  mood,
  setMood,
  saving,
  handleSaveSession,
}: CompleteViewProps) {
  return (
    <ScrollView
      style={[styles.screen, { paddingTop: insets.top + Spacing.sm }]}
      contentContainerStyle={styles.completeContent}
    >
      <View style={styles.sessionHeader}>
        <TouchableOpacity onPress={() => router.replace("/(tabs)")}>
          <Ionicons name="close" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.timerText}>{formatTime(elapsedSeconds)}</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.completeIcon}>
        <Ionicons name="checkmark-circle" size={72} color={Colors.primary} />
      </View>
      <Text style={styles.completeTitle}>Workout Complete!</Text>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statCardLabel}>DURATION</Text>
          <Text style={styles.statCardValue}>
            {Math.round(sessionResult.durationSeconds / 60)} <Text style={styles.statCardUnit}>MIN</Text>
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statCardLabel}>VOLUME</Text>
          <Text style={styles.statCardValue}>
            {sessionResult.totalVolume.toLocaleString()} <Text style={styles.statCardUnit}>KG</Text>
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statCardLabel}>SETS</Text>
          <Text style={styles.statCardValue}>
            {sessionResult.totalSets} <Text style={styles.statCardUnit}>TOTAL</Text>
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statCardLabel}>BURN</Text>
          <Text style={styles.statCardValue}>
            {sessionResult.estimatedCalories} <Text style={styles.statCardUnit}>KCAL</Text>
          </Text>
        </View>
      </View>

      <Text style={styles.moodTitle}>How did it feel?</Text>
      <View style={styles.moodRow}>
        {MOODS.map((m) => (
          <TouchableOpacity
            key={m.key}
            style={[styles.moodBtn, mood === m.key && styles.moodBtnActive]}
            onPress={() => setMood(m.key)}
          >
            <Ionicons name={m.icon as never} size={28} color={mood === m.key ? Colors.primary : Colors.textSecondary} />
            <Text style={[styles.moodLabel, mood === m.key && { color: Colors.primary }]}>{m.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.doneButton, saving && { opacity: 0.5 }]}
        onPress={handleSaveSession}
        disabled={saving}
      >
        <Text style={styles.doneText}>{saving ? "Saving..." : "DONE"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
