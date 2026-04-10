import { useAlert } from "@/components/CustomAlert";
import { Colors, Spacing } from "@/constants/theme";
import { getExerciseGifUrl } from "@/lib/exercisedb";
import { auth, db } from "@/lib/firebase";
import { playRestTimerEndSound } from "@/lib/sound";
import { Exercise, ExerciseLog, Mood, SessionResult } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { addDoc, collection, deleteDoc, doc, increment, setDoc, updateDoc } from "firebase/firestore";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CompleteView from "@/components/workout/CompleteView";
import RestTimerView from "@/components/workout/RestTimerView";
import SetInputModal from "@/components/workout/SetInputModal";
import { styles } from "@/constants/sessionStyles";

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

  const exercises: Exercise[] = useMemo(() => workout?.exercises ?? [], [workout]);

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

  const [elapsedSeconds, setElapsedSeconds] = useState(resumeData?.elapsedSeconds ?? 0);
  const timerRef = useRef<ReturnType<typeof setInterval>>(null);
  const startTimeRef = useRef(Date.now() - (resumeData?.elapsedSeconds ?? 0) * 1000);

  const [restSeconds, setRestSeconds] = useState(0);
  const restTimerRef = useRef<ReturnType<typeof setInterval>>(null);
  const restDuration = useMemo(() => {
    const restStr = exercises[currentExIndex]?.rest ?? "60s";
    return parseInt(restStr) || 60;
  }, [currentExIndex, exercises]);

  const [inputWeight, setInputWeight] = useState(0);
  const [inputReps, setInputReps] = useState(10);

  const [mood, setMood] = useState<Mood | undefined>();
  const [note] = useState("");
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
  }, [exerciseLogs, elapsedSeconds, currentExIndex, currentSetIndex, params.workout]);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

      router.replace("/(tabs)");
    } catch {
      showAlert("Error", "Failed to save session.");
    } finally {
      setSaving(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workout, sessionResult, router]);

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

  if (phase === "rest") {
    const nextExercise = currentExIndex < exercises.length - 1 ? exercises[currentExIndex + 1] : null;
    return (
      <RestTimerView
        insets={insets}
        handleClose={handleClose}
        formatTime={formatTime}
        elapsedSeconds={elapsedSeconds}
        restSeconds={restSeconds}
        setRestSeconds={setRestSeconds}
        nextExercise={nextExercise}
        exerciseGifs={exerciseGifs}
        skipRest={skipRest}
      />
    );
  }

  if (phase === "complete") {
    return (
      <CompleteView
        insets={insets}
        router={router}
        formatTime={formatTime}
        elapsedSeconds={elapsedSeconds}
        sessionResult={sessionResult}
        mood={mood}
        setMood={setMood}
        saving={saving}
        handleSaveSession={handleSaveSession}
      />
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + Spacing.sm }]}>
      <SetInputModal
        visible={phase === "setInput"}
        currentSetIndex={currentSetIndex}
        currentExerciseName={currentExercise?.name ?? ""}
        lastCompletedSet={lastCompletedSet}
        inputWeight={inputWeight}
        setInputWeight={setInputWeight}
        inputReps={inputReps}
        setInputReps={setInputReps}
        handleLogSet={handleLogSet}
        onClose={() => setPhase("workout")}
        insets={insets}
      />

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
                  style={[styles.exerciseGif, { mixBlendMode: "multiply" } as never]}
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
