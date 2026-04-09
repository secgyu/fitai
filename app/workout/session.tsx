import { useAlert } from "@/components/CustomAlert";
import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { getExerciseGifUrl } from "@/lib/exercisedb";
import { auth, db } from "@/lib/firebase";
import { playRestTimerEndSound } from "@/lib/sound";
import { Exercise, ExerciseLog, Mood, SessionResult } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { addDoc, collection, deleteDoc, doc, getDoc, increment, setDoc, updateDoc } from "firebase/firestore";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type SessionPhase = "workout" | "rest" | "setInput" | "complete";

export default function WorkoutSessionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showAlert } = useAlert();
  const params = useLocalSearchParams<{ workout: string; resume: string }>();

  const workout = useMemo(() => {
    try {
      return JSON.parse(params.workout ?? "{}");
    } catch {
      return null;
    }
  }, [params.workout]);

  const resumeData = useMemo(() => {
    try {
      return params.resume ? JSON.parse(params.resume) : null;
    } catch {
      return null;
    }
  }, [params.resume]);

  const exercises: Exercise[] = workout?.exercises ?? [];

  const [phase, setPhase] = useState<SessionPhase>("workout");
  const [currentExIndex, setCurrentExIndex] = useState(resumeData?.currentExIndex ?? 0);
  const [currentSetIndex, setCurrentSetIndex] = useState(resumeData?.currentSetIndex ?? 0);
  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>(() => {
    if (resumeData?.exerciseLogs) return resumeData.exerciseLogs;
    return exercises.map((ex) => ({
      name: ex.name,
      targetMuscle: ex.targetMuscle,
      sets: Array.from({ length: ex.sets }, (_, i) => ({
        setNumber: i + 1,
        weight: 0,
        reps: parseInt(ex.reps) || 10,
        completed: false,
      })),
    }));
  });

  // Timer
  const [elapsedSeconds, setElapsedSeconds] = useState(resumeData?.elapsedSeconds ?? 0);
  const timerRef = useRef<ReturnType<typeof setInterval>>(null);
  const startTimeRef = useRef(Date.now() - (resumeData?.elapsedSeconds ?? 0) * 1000);

  // Rest timer
  const [restSeconds, setRestSeconds] = useState(0);
  const restTimerRef = useRef<ReturnType<typeof setInterval>>(null);
  const restDuration = useMemo(() => {
    const restStr = exercises[currentExIndex]?.rest ?? "60s";
    return parseInt(restStr) || 60;
  }, [currentExIndex, exercises]);

  const [inputWeight, setInputWeight] = useState(0);
  const [inputReps, setInputReps] = useState(10);

  const [mood, setMood] = useState<Mood | undefined>();
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const currentExercise = exercises[currentExIndex];
  const currentLog = exerciseLogs[currentExIndex];
  const lastCompletedSet = currentLog?.sets.filter((s) => s.completed).slice(-1)[0];

  const [exerciseGifs, setExerciseGifs] = useState<Record<string, string>>({});
  const fetchedRef = useRef(new Set<string>());

  useEffect(() => {
    exercises.forEach((ex) => {
      if (fetchedRef.current.has(ex.name)) return;
      fetchedRef.current.add(ex.name);
      getExerciseGifUrl(ex.name).then((url) => {
        if (url) setExerciseGifs((prev) => ({ ...prev, [ex.name]: url }));
      });
    });
  }, [exercises]);

  const currentGif = currentExercise ? exerciseGifs[currentExercise.name] : undefined;

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const formatTime = useCallback((s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  }, []);

  const progressPercent = useMemo(() => {
    const total = exercises.reduce((sum, ex) => sum + ex.sets, 0);
    const done = exerciseLogs.reduce((sum, log) => sum + log.sets.filter((s) => s.completed).length, 0);
    return total > 0 ? done / total : 0;
  }, [exercises, exerciseLogs]);

  const openSetInput = useCallback(() => {
    if (lastCompletedSet) {
      setInputWeight(lastCompletedSet.weight);
      setInputReps(lastCompletedSet.reps);
    } else {
      setInputWeight(0);
      setInputReps(parseInt(currentExercise?.reps) || 10);
    }
    setPhase("setInput");
  }, [lastCompletedSet, currentExercise]);

  const handleLogSet = useCallback(() => {
    setExerciseLogs((prev) => {
      const updated = [...prev];
      const exLog = { ...updated[currentExIndex] };
      const sets = [...exLog.sets];
      sets[currentSetIndex] = {
        ...sets[currentSetIndex],
        weight: inputWeight,
        reps: inputReps,
        completed: true,
      };
      exLog.sets = sets;
      updated[currentExIndex] = exLog;
      return updated;
    });

    const isLastSet = currentSetIndex >= (currentExercise?.sets ?? 0) - 1;
    const isLastExercise = currentExIndex >= exercises.length - 1;

    if (isLastSet && isLastExercise) {
      setPhase("complete");
    } else if (isLastSet) {
      setCurrentExIndex((prev: number) => prev + 1);
      setCurrentSetIndex(0);
      startRest();
    } else {
      setCurrentSetIndex((prev: number) => prev + 1);
      startRest();
    }
  }, [currentExIndex, currentSetIndex, inputWeight, inputReps, currentExercise, exercises.length]);

  const startRest = useCallback(() => {
    setRestSeconds(restDuration);
    setPhase("rest");
    restTimerRef.current = setInterval(() => {
      setRestSeconds((prev) => {
        if (prev <= 1) {
          if (restTimerRef.current) clearInterval(restTimerRef.current);
          playRestTimerEndSound();
          setPhase("workout");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [restDuration]);

  const skipRest = useCallback(() => {
    if (restTimerRef.current) clearInterval(restTimerRef.current);
    setRestSeconds(0);
    setPhase("workout");
  }, []);

  const savePartialSession = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;

    const completedSets = exerciseLogs.reduce((sum, log) => sum + log.sets.filter((s) => s.completed).length, 0);
    if (completedSets === 0) return;

    await setDoc(doc(db, "users", user.uid, "activeSession", "current"), {
      workout: JSON.parse(params.workout ?? "{}"),
      exerciseLogs,
      currentExIndex,
      currentSetIndex,
      elapsedSeconds,
      startedAt: new Date(startTimeRef.current),
      savedAt: new Date(),
    });
  }, [exerciseLogs, elapsedSeconds, workout, currentExIndex, currentSetIndex, params.workout]);

  const handleClose = useCallback(() => {
    const completedSets = exerciseLogs.reduce((sum, log) => sum + log.sets.filter((s) => s.completed).length, 0);

    if (completedSets === 0) {
      showAlert("End Workout?", "No sets logged yet.", [
        { text: "Cancel", style: "cancel" },
        { text: "End", style: "destructive", onPress: () => router.back() },
      ]);
    } else {
      showAlert("End Workout?", `Save ${completedSets} completed set${completedSets > 1 ? "s" : ""}?`, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Discard",
          style: "destructive",
          onPress: async () => {
            const user = auth.currentUser;
            if (user) await deleteDoc(doc(db, "users", user.uid, "activeSession", "current")).catch(() => {});
            router.back();
          },
        },
        {
          text: "Save & Exit",
          onPress: async () => {
            await savePartialSession();
            router.replace("/(tabs)");
          },
        },
      ]);
    }
  }, [router, exerciseLogs, savePartialSession]);

  const sessionResult = useMemo<SessionResult>(() => {
    let totalVolume = 0;
    let totalSets = 0;
    for (const log of exerciseLogs) {
      for (const set of log.sets) {
        if (set.completed) {
          totalVolume += set.weight * set.reps;
          totalSets++;
        }
      }
    }
    const durationSeconds = elapsedSeconds;
    const estimatedCalories = Math.round((durationSeconds / 60) * 7);
    return { durationSeconds, totalVolume, totalSets, estimatedCalories, exercises: exerciseLogs, mood, note };
  }, [exerciseLogs, elapsedSeconds, mood, note]);

  const handleSaveSession = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;

    setSaving(true);
    try {
      await addDoc(collection(db, "sessions"), {
        userId: user.uid,
        routineName: workout?.title ?? "Workout",
        startedAt: new Date(startTimeRef.current),
        endedAt: new Date(),
        durationMin: Math.round(sessionResult.durationSeconds / 60),
        totalVolume: sessionResult.totalVolume,
        totalSets: sessionResult.totalSets,
        estimatedCalories: sessionResult.estimatedCalories,
        mood: sessionResult.mood,
        note: sessionResult.note,
        exercises: sessionResult.exercises,
      });

      await updateDoc(doc(db, "users", user.uid), {
        currentStreak: increment(1),
      });

      await deleteDoc(doc(db, "users", user.uid, "activeSession", "current")).catch(() => {});

      showAlert("Workout Complete!", "Share this workout to the community?", [
        {
          text: "Share",
          onPress: async () => {
            try {
              const userSnap = await getDoc(doc(db, "users", user.uid));
              const profile = userSnap.data() || {};
              const durationMin = Math.round(sessionResult.durationSeconds / 60);
              const topExercises = sessionResult.exercises.slice(0, 3).map((ex) => {
                const bestSet = ex.sets.reduce((best, s) => (s.weight > best.weight ? s : best), ex.sets[0]);
                return { name: ex.name, detail: `${bestSet.weight}kg x ${bestSet.reps}` };
              });

              await addDoc(collection(db, "posts"), {
                authorId: user.uid,
                authorName: profile.displayName || user.displayName || "User",
                authorUsername: profile.username || `@${user.email?.split("@")[0]}`,
                authorPhotoURL: profile.photoURL || null,
                workoutTitle: workout?.title ?? "Workout",
                workoutStats: {
                  duration: `${durationMin} min`,
                  volume: `${sessionResult.totalVolume.toLocaleString()} kg`,
                  sets: `${sessionResult.totalSets} sets`,
                },
                exercises: topExercises,
                badges: [],
                caption: sessionResult.note || `Completed ${workout?.title ?? "a workout"}!`,
                hashtags: "#FitAI #Workout",
                likes: [],
                commentCount: 0,
                bookmarks: [],
                createdAt: new Date(),
              });
            } catch (err) {
              console.error("Failed to create post:", err);
            }
            router.replace("/(tabs)");
          },
        },
        { text: "Skip", style: "cancel", onPress: () => router.replace("/(tabs)") },
      ]);
    } catch {
      showAlert("Error", "Failed to save session.");
    } finally {
      setSaving(false);
    }
  }, [workout, sessionResult, router]);

  const renderSetInput = () => (
    <Modal visible={phase === "setInput"} animationType="slide" transparent>
      <View style={[styles.modalOverlay, { paddingTop: insets.top }]}>
        <View style={styles.modalHandle} />
        <Text style={styles.modalTitle}>Set {currentSetIndex + 1}</Text>
        <Text style={styles.modalSubtitle}>{currentExercise?.name}</Text>

        {lastCompletedSet && (
          <View style={styles.refBadge}>
            <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
            <Text style={styles.refText}>
              REF: LAST SET {lastCompletedSet.weight}KG X {lastCompletedSet.reps}
            </Text>
          </View>
        )}

        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>WEIGHT (KG)</Text>
          <View style={styles.inputRow}>
            <TouchableOpacity style={styles.inputBtn} onPress={() => setInputWeight(Math.max(0, inputWeight - 2.5))}>
              <Text style={styles.inputBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.inputValue}>{inputWeight}</Text>
            <TouchableOpacity style={styles.inputBtn} onPress={() => setInputWeight(inputWeight + 2.5)}>
              <Text style={styles.inputBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>REPS</Text>
          <View style={styles.inputRow}>
            <TouchableOpacity style={styles.inputBtn} onPress={() => setInputReps(Math.max(1, inputReps - 1))}>
              <Text style={styles.inputBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.inputValue}>{inputReps}</Text>
            <TouchableOpacity style={styles.inputBtn} onPress={() => setInputReps(inputReps + 1)}>
              <Text style={styles.inputBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.logSetButton} onPress={handleLogSet}>
          <Ionicons name="checkmark-circle" size={22} color={Colors.background} />
          <Text style={styles.logSetText}>LOG SET</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setPhase("workout")} style={styles.skipSetButton}>
          <Text style={styles.skipSetText}>SKIP THIS SET</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );

  const renderRestTimer = () => {
    const nextExercise = currentExIndex < exercises.length - 1 ? exercises[currentExIndex + 1] : null;

    return (
      <View style={[styles.screen, { paddingTop: insets.top + Spacing.sm }]}>
        <View style={styles.sessionHeader}>
          <TouchableOpacity onPress={handleClose}>
            <Ionicons name="close" size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.timerText}>{formatTime(elapsedSeconds)}</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.restContent}>
          <Text style={styles.restLabel}>RESTING</Text>
          <View style={styles.timerCircle}>
            <Text style={styles.timerBig}>{formatTime(restSeconds)}</Text>
          </View>

          <View style={styles.timeAdjust}>
            <TouchableOpacity style={styles.timeBtn} onPress={() => setRestSeconds(Math.max(0, restSeconds - 15))}>
              <Text style={styles.timeBtnText}>-15s</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.timeBtn} onPress={() => setRestSeconds(restSeconds + 30)}>
              <Text style={styles.timeBtnText}>+30s</Text>
            </TouchableOpacity>
          </View>

          {nextExercise && (
            <View style={styles.upNextCard}>
              <Text style={styles.upNextLabel}>UP NEXT</Text>
              <Text style={styles.upNextName}>{nextExercise.name}</Text>
              <View style={styles.upNextStats}>
                <Text style={styles.upNextStat}>SETS {nextExercise.sets}</Text>
                <Text style={styles.upNextStat}>REPS {nextExercise.reps}</Text>
              </View>
              {exerciseGifs[nextExercise.name] && (
                <View style={styles.upNextGifWrapper}>
                  <Image
                    source={{ uri: exerciseGifs[nextExercise.name] }}
                    style={[styles.upNextGif, { mixBlendMode: "multiply" } as any]}
                    resizeMode="contain"
                  />
                </View>
              )}
            </View>
          )}

          <TouchableOpacity style={styles.skipRestButton} onPress={skipRest}>
            <Text style={styles.skipRestText}>SKIP REST</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ── RENDER: Complete ──
  const renderComplete = () => {
    const moods: { key: Mood; icon: string; label: string }[] = [
      { key: "terrible", icon: "sad-outline", label: "Terrible" },
      { key: "bad", icon: "thumbs-down-outline", label: "Bad" },
      { key: "okay", icon: "hand-right-outline", label: "Okay" },
      { key: "good", icon: "flame-outline", label: "Good" },
      { key: "great", icon: "trophy-outline", label: "Great" },
    ];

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
          {moods.map((m) => (
            <TouchableOpacity
              key={m.key}
              style={[styles.moodBtn, mood === m.key && styles.moodBtnActive]}
              onPress={() => setMood(m.key)}
            >
              <Ionicons name={m.icon as any} size={28} color={mood === m.key ? Colors.primary : Colors.textSecondary} />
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
  };

  // ── RENDER: Workout ──
  if (!workout || exercises.length === 0) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <Text style={styles.errorText}>No workout data</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.retryText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (phase === "rest") return renderRestTimer();
  if (phase === "complete") return renderComplete();

  return (
    <View style={[styles.screen, { paddingTop: insets.top + Spacing.sm }]}>
      {renderSetInput()}

      <View style={styles.sessionHeader}>
        <TouchableOpacity onPress={handleClose}>
          <Ionicons name="close" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.timerText}>{formatTime(elapsedSeconds)}</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.progressSection}>
        <Text style={styles.progressLabel}>
          {currentExIndex + 1}
          <Text style={styles.progressTotal}>/{exercises.length}</Text>
        </Text>
        <Text style={styles.progressText}>EXERCISES PROGRESS</Text>
      </View>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progressPercent * 100}%` }]} />
      </View>

      <ScrollView style={styles.workoutBody} showsVerticalScrollIndicator={false}>
        <Text style={styles.exerciseTitle}>{currentExercise?.name}</Text>
        <Text style={styles.exerciseMuscle}>Primary: {currentExercise?.targetMuscle}</Text>

        {(currentGif || currentExercise?.note) && (
          <View style={styles.coachTip}>
            {currentGif && (
              <View style={styles.gifWrapper}>
                <Image
                  source={{ uri: currentGif }}
                  style={[styles.exerciseGif, { mixBlendMode: "multiply" } as any]}
                  resizeMode="contain"
                />
              </View>
            )}
            {currentExercise?.note && (
              <View style={styles.coachTipOverlay}>
                <View style={styles.coachTipBadge}>
                  <Ionicons name="sparkles" size={12} color={Colors.primary} />
                  <Text style={styles.coachTipBadgeText}>COACH TIP</Text>
                </View>
                <Text style={styles.coachTipText}>{currentExercise.note}</Text>
              </View>
            )}
          </View>
        )}

        {currentLog?.sets.map((set, i) => (
          <View
            key={i}
            style={[
              styles.setRow,
              i === currentSetIndex && !set.completed && styles.setRowActive,
              set.completed && styles.setRowDone,
            ]}
          >
            <View style={[styles.setIndex, set.completed && styles.setIndexDone]}>
              {set.completed ? (
                <Ionicons name="checkmark" size={14} color={Colors.primary} />
              ) : (
                <Text style={styles.setIndexText}>{set.setNumber}</Text>
              )}
            </View>
            <View style={styles.setDetails}>
              <View>
                <Text style={styles.setDetailLabel}>WEIGHT</Text>
                <Text style={styles.setDetailValue}>{set.completed ? `${set.weight} kg` : "—"}</Text>
              </View>
              <View>
                <Text style={styles.setDetailLabel}>REPS</Text>
                <Text style={styles.setDetailValue}>{set.completed ? set.reps : "—"}</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.bottomAction, { paddingBottom: insets.bottom + Spacing.sm }]}>
        <TouchableOpacity style={styles.startSetButton} onPress={openSetInput}>
          <Text style={styles.startSetText}>{currentSetIndex + 1} SET COMPLETE →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.xl,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },
  retryText: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.md,
    color: Colors.primary,
    marginTop: Spacing.md,
  },

  sessionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  timerText: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes.lg,
    color: Colors.primary,
  },

  progressSection: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  progressLabel: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["3xl"],
    color: Colors.text,
  },
  progressTotal: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes.lg,
    color: Colors.textMuted,
  },
  progressText: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.xs,
    color: Colors.primary,
    letterSpacing: 1,
  },
  progressBar: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    marginBottom: Spacing.lg,
  },
  progressFill: {
    height: 4,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },

  workoutBody: {
    flex: 1,
  },
  exerciseTitle: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["2xl"],
    color: Colors.text,
    marginBottom: 4,
  },
  exerciseMuscle: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  coachTip: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
    overflow: "hidden",
  },
  gifWrapper: {
    backgroundColor: "#808080",
  },
  exerciseGif: {
    width: "100%",
    height: 200,
  },
  coachTipOverlay: {
    padding: Spacing.md,
  },
  coachTipBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: Spacing.sm,
  },
  coachTipBadgeText: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.primary,
    letterSpacing: 1,
  },
  coachTipText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },

  setRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
  },
  setRowActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  setRowDone: {
    opacity: 0.6,
  },
  setIndex: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
  },
  setIndexDone: {
    backgroundColor: `${Colors.primary}20`,
  },
  setIndexText: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  setDetails: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
  },
  setDetailLabel: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    letterSpacing: 0.5,
  },
  setDetailValue: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text,
    marginTop: 2,
  },

  bottomAction: {
    paddingTop: Spacing.md,
  },
  startSetButton: {
    backgroundColor: Colors.primary,
    height: 56,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: Spacing.sm,
  },
  startSetText: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.md,
    color: Colors.background,
    letterSpacing: 1,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.xl,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
  },
  modalTitle: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["3xl"],
    color: Colors.text,
  },
  modalSubtitle: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.md,
    color: Colors.primary,
    marginBottom: Spacing.md,
  },
  refBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.surface,
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  refText: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  inputCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginBottom: Spacing.md,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xl,
  },
  inputBtn: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: Colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
  },
  inputBtnText: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["2xl"],
    color: Colors.text,
  },
  inputValue: {
    fontFamily: Fonts.heading.bold,
    fontSize: 56,
    color: Colors.text,
    minWidth: 100,
    textAlign: "center",
  },
  logSetButton: {
    backgroundColor: Colors.primary,
    height: 56,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  logSetText: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes.lg,
    color: Colors.background,
    letterSpacing: 1,
  },
  skipSetButton: {
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  skipSetText: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    letterSpacing: 1,
  },

  restContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.lg,
  },
  restLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 2,
  },
  timerCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 6,
    borderColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  timerBig: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["4xl"],
    color: Colors.text,
  },
  timeAdjust: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  timeBtn: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  timeBtnText: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  upNextCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    width: "100%",
  },
  upNextLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.primary,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  upNextName: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  upNextStats: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  upNextStat: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  upNextGifWrapper: {
    backgroundColor: "#808080",
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.sm,
    overflow: "hidden",
  },
  upNextGif: {
    width: "100%",
    height: 140,
  },
  skipRestButton: {
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing["2xl"],
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  skipRestText: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    letterSpacing: 1,
  },

  // Complete
  completeContent: {
    alignItems: "center",
    paddingBottom: Spacing["3xl"],
  },
  completeIcon: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  completeTitle: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["2xl"],
    color: Colors.text,
    marginBottom: Spacing.xl,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    width: "100%",
    marginBottom: Spacing.xl,
  },
  statCard: {
    width: "48%",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statCardLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  statCardValue: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["2xl"],
    color: Colors.text,
  },
  statCardUnit: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  moodTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    marginBottom: Spacing.md,
    alignSelf: "flex-start",
  },
  moodRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  moodBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  moodBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}20`,
  },
  moodLabel: {
    fontFamily: Fonts.body.medium,
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  doneButton: {
    backgroundColor: Colors.primary,
    height: 56,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  doneText: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes.lg,
    color: Colors.background,
    letterSpacing: 1,
  },
});
