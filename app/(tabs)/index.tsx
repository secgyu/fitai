import ScreenLoader from "@/components/ScreenLoader";
import { Colors, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { generateWorkout } from "@/lib/openai";
import { UserProfile, Workout } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { styles } from "@/constants/homeStyles";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}

function formatDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState("User");
  const [error, setError] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<Record<string, unknown> | null>(null);

  const loadWorkout = useCallback(async (forceNew = false) => {
    const user = auth.currentUser;
    if (!user) return;

    setError(null);
    try {
      const userSnap = await getDoc(doc(db, "users", user.uid));
      const userData = userSnap.data() as UserProfile | undefined;
      if (!userData) return;

      setUserName(userData.displayName ?? user.displayName ?? "User");

      const activeSnap = await getDoc(doc(db, "users", user.uid, "activeSession", "current"));
      setActiveSession(activeSnap.exists() ? (activeSnap.data() as Record<string, unknown>) : null);

      const today = getTodayString();
      const workoutRef = doc(db, "users", user.uid, "workouts", today);

      if (!forceNew) {
        const cached = await getDoc(workoutRef);
        if (cached.exists()) {
          setWorkout(cached.data() as Workout);
          return;
        }
      }

      const generated = await generateWorkout(userData);
      await setDoc(workoutRef, { ...generated, createdAt: new Date() });
      setWorkout(generated);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate workout");
    }
  }, []);

  useEffect(() => {
    loadWorkout().finally(() => setLoading(false));
  }, [loadWorkout]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadWorkout(true);
    setRefreshing(false);
  }, [loadWorkout]);

  if (loading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ScreenLoader />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <Ionicons name="warning-outline" size={48} color={Colors.error} />
        <Text style={styles.errorTitle}>Oops!</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            setLoading(true);
            loadWorkout().finally(() => setLoading(false));
          }}
        >
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} />}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()},</Text>
            <Text style={styles.userName}>{userName}</Text>
          </View>
          <View style={styles.dateBadge}>
            <Ionicons name="calendar-outline" size={14} color={Colors.primary} />
            <Text style={styles.dateText}>{formatDate()}</Text>
          </View>
        </View>

        {workout && (
          <>
            <View style={styles.overviewCard}>
              <View style={styles.overviewHeader}>
                <View>
                  <Text style={styles.overviewLabel}>TODAY&apos;S WORKOUT</Text>
                  <Text style={styles.overviewTitle}>{workout.title}</Text>
                </View>
                <View style={styles.difficultyBadge}>
                  <Text style={styles.difficultyText}>{workout.difficulty}</Text>
                </View>
              </View>

              <View style={styles.overviewStats}>
                <View style={styles.stat}>
                  <Ionicons name="body-outline" size={18} color={Colors.primary} />
                  <Text style={styles.statValue}>{workout.focusArea}</Text>
                </View>
                <View style={styles.stat}>
                  <Ionicons name="time-outline" size={18} color={Colors.primary} />
                  <Text style={styles.statValue}>{workout.estimatedMinutes} min</Text>
                </View>
                <View style={styles.stat}>
                  <Ionicons name="barbell-outline" size={18} color={Colors.primary} />
                  <Text style={styles.statValue}>{workout.exercises.length} exercises</Text>
                </View>
              </View>

              <View style={styles.tipRow}>
                <Ionicons name="sparkles" size={14} color={Colors.primary} />
                <Text style={styles.tipText}>{workout.aiTip}</Text>
              </View>

              {activeSession ? (
                <View style={styles.resumeRow}>
                  <TouchableOpacity
                    style={styles.resumeButton}
                    onPress={() =>
                      router.push({
                        pathname: "/workout/session",
                        params: {
                          workout: JSON.stringify(activeSession.workout),
                          resume: JSON.stringify({
                            exerciseLogs: activeSession.exerciseLogs,
                            currentExIndex: activeSession.currentExIndex,
                            currentSetIndex: activeSession.currentSetIndex,
                            elapsedSeconds: activeSession.elapsedSeconds,
                          }),
                        },
                      })
                    }
                    activeOpacity={0.8}
                  >
                    <Ionicons name="play-circle" size={22} color={Colors.background} />
                    <Text style={styles.startWorkoutText}>RESUME WORKOUT</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.discardButton}
                    onPress={async () => {
                      const user = auth.currentUser;
                      if (user) await deleteDoc(doc(db, "users", user.uid, "activeSession", "current")).catch(() => {});
                      setActiveSession(null);
                    }}
                  >
                    <Ionicons name="trash-outline" size={18} color={Colors.error} />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.startWorkoutButton}
                  onPress={() =>
                    router.push({
                      pathname: "/workout/session",
                      params: { workout: JSON.stringify(workout) },
                    })
                  }
                  activeOpacity={0.8}
                >
                  <Ionicons name="play-circle" size={22} color={Colors.background} />
                  <Text style={styles.startWorkoutText}>START WORKOUT</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.sectionHeader}>
              <Ionicons name="flame-outline" size={18} color={Colors.tertiary} />
              <Text style={styles.sectionTitle}>WARM-UP</Text>
            </View>
            <View style={styles.warmupCard}>
              {workout.warmup.map((item, i) => (
                <View key={i} style={styles.warmupItem}>
                  <View style={styles.warmupDot} />
                  <Text style={styles.warmupText}>{item}</Text>
                </View>
              ))}
            </View>

            <View style={styles.sectionHeader}>
              <Ionicons name="fitness-outline" size={18} color={Colors.primary} />
              <Text style={styles.sectionTitle}>EXERCISES</Text>
            </View>
            {workout.exercises.map((ex, i) => (
              <View key={i} style={styles.exerciseCard}>
                <View style={styles.exerciseIndex}>
                  <Text style={styles.exerciseIndexText}>{i + 1}</Text>
                </View>
                <View style={styles.exerciseContent}>
                  <Text style={styles.exerciseName}>{ex.name}</Text>
                  <Text style={styles.exerciseMuscle}>{ex.targetMuscle}</Text>
                  <View style={styles.exerciseDetails}>
                    <View style={styles.detailChip}>
                      <Text style={styles.detailLabel}>{ex.sets} sets</Text>
                    </View>
                    <View style={styles.detailChip}>
                      <Text style={styles.detailLabel}>{ex.reps} reps</Text>
                    </View>
                    <View style={styles.detailChip}>
                      <Ionicons name="timer-outline" size={12} color={Colors.textSecondary} />
                      <Text style={styles.detailLabel}>{ex.rest}</Text>
                    </View>
                  </View>
                  {ex.note && <Text style={styles.exerciseNote}>{ex.note}</Text>}
                </View>
              </View>
            ))}

            <View style={styles.sectionHeader}>
              <Ionicons name="snow-outline" size={18} color={Colors.info} />
              <Text style={styles.sectionTitle}>COOL-DOWN</Text>
            </View>
            <View style={styles.cooldownCard}>
              <Text style={styles.cooldownText}>{workout.cooldown}</Text>
            </View>

            <TouchableOpacity
              style={[styles.regenerateButton, refreshing && styles.regenerateButtonDisabled]}
              onPress={handleRefresh}
              disabled={refreshing}
              activeOpacity={0.7}
            >
              {refreshing ? (
                <ActivityIndicator size="small" color={Colors.primary} />
              ) : (
                <Ionicons name="refresh-outline" size={18} color={Colors.primary} />
              )}
              <Text style={styles.regenerateText}>{refreshing ? "Generating..." : "Generate New Routine"}</Text>
            </TouchableOpacity>
          </>
        )}

        {/* Loading Overlay */}
        {refreshing && (
          <View style={styles.refreshOverlay}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.refreshOverlayText}>Generating new routine...</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
