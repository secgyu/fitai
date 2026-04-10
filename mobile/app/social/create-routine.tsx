import { useAlert } from "@/components/CustomAlert";
import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface RoutineExercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weight: number;
  gifUrl?: string;
}

const GOALS = ["Strength", "Hypertrophy", "Endurance", "Fat Loss"] as const;

export default function CreateRoutineScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [routineName, setRoutineName] = useState("");
  const [selectedGoal, setSelectedGoal] = useState<string>("Strength");
  const [exercises, setExercises] = useState<RoutineExercise[]>([
    { id: "1", name: "Bench Press", sets: 3, reps: 10, weight: 60 },
    { id: "2", name: "Cable Fly", sets: 4, reps: 12, weight: 15 },
  ]);
  const [saving, setSaving] = useState(false);
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);
  const { showAlert } = useAlert();

  const addExercise = () => {
    setExercises([...exercises, { id: Date.now().toString(), name: "", sets: 3, reps: 10, weight: 0 }]);
  };

  const removeExercise = (id: string) => {
    if (exercises.length <= 1) return;
    setExercises(exercises.filter((e) => e.id !== id));
  };

  const moveExercise = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= exercises.length) return;
    const next = [...exercises];
    [next[idx], next[target]] = [next[target], next[idx]];
    setExercises(next);
  };

  const updateExercise = (id: string, field: keyof RoutineExercise, value: string | number) => {
    setExercises(exercises.map((e) => (e.id === id ? { ...e, [field]: value } : e)));
  };

  const addSet = (id: string) => {
    setExercises(exercises.map((e) => (e.id === id ? { ...e, sets: e.sets + 1 } : e)));
  };

  useEffect(() => {
    exercises.forEach((ex) => {
      if (ex.name && !ex.gifUrl) fetchGif(ex.id, ex.name);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const gifTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const fetchGif = (id: string, name: string) => {
    if (gifTimers.current[id]) clearTimeout(gifTimers.current[id]);
    gifTimers.current[id] = setTimeout(async () => {
      if (!name.trim()) return;
      try {
        const apiKey = process.env.EXPO_PUBLIC_RAPIDAPI_KEY;
        const res = await fetch(
          `https://exercisedb.p.rapidapi.com/exercises/name/${encodeURIComponent(name.toLowerCase())}?limit=1`,
          { headers: { "x-rapidapi-key": apiKey || "", "x-rapidapi-host": "exercisedb.p.rapidapi.com" } },
        );
        const data = await res.json();
        if (data?.[0]?.gifUrl) {
          setExercises((prev) => prev.map((e) => (e.id === id ? { ...e, gifUrl: data[0].gifUrl } : e)));
        }
      } catch {}
    }, 800);
  };

  const estimatedMinutes = exercises.reduce((sum, e) => sum + e.sets * 2.5, 0);

  const handleSave = async () => {
    if (!routineName.trim()) {
      showAlert("Error", "Please enter a routine name.");
      return;
    }
    if (exercises.some((e) => !e.name.trim())) {
      showAlert("Error", "Please fill in all exercise names.");
      return;
    }

    const user = auth.currentUser;
    if (!user) return;

    setSaving(true);
    try {
      await addDoc(collection(db, "routines"), {
        userId: user.uid,
        name: routineName.trim(),
        goal: selectedGoal,
        exercises: exercises.map((e) => ({ name: e.name, sets: e.sets, reps: e.reps, weight: e.weight })),
        createdAt: serverTimestamp(),
      });
      showAlert("Saved!", "Your routine has been created.", [{ text: "OK", onPress: () => router.back() }]);
    } catch {
      showAlert("Error", "Failed to save routine.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Routine</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving}>
          <Text style={[styles.saveBtn, saving && { opacity: 0.5 }]}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.label}>ROUTINE NAME</Text>
        <TextInput
          style={styles.nameInput}
          placeholder="My Chest Day"
          placeholderTextColor={Colors.textMuted}
          value={routineName}
          onChangeText={setRoutineName}
        />
        <View style={styles.nameUnderline} />

        <Text style={styles.label}>SELECT GOAL</Text>
        <View style={styles.goalRow}>
          {GOALS.map((g) => (
            <TouchableOpacity
              key={g}
              style={[styles.goalChip, selectedGoal === g && styles.goalChipActive]}
              onPress={() => setSelectedGoal(g)}
            >
              <Text style={[styles.goalText, selectedGoal === g && styles.goalTextActive]}>{g}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.label}>EXERCISE LIST</Text>
          <Text style={styles.itemCount}>{exercises.length} items</Text>
        </View>

        {exercises.map((ex, idx) => (
          <View key={ex.id} style={styles.exerciseCard}>
            <View style={styles.exerciseMain}>
              <View style={styles.dragHandle}>
                <TouchableOpacity onPress={() => moveExercise(idx, -1)} disabled={idx === 0} hitSlop={6}>
                  <Ionicons name="chevron-up" size={16} color={idx === 0 ? Colors.border : Colors.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => moveExercise(idx, 1)}
                  disabled={idx === exercises.length - 1}
                  hitSlop={6}
                >
                  <Ionicons
                    name="chevron-down"
                    size={16}
                    color={idx === exercises.length - 1 ? Colors.border : Colors.textMuted}
                  />
                </TouchableOpacity>
              </View>
              <View style={styles.exerciseGifPlaceholder}>
                {ex.gifUrl ? (
                  <Image source={{ uri: ex.gifUrl }} style={styles.exerciseGif} />
                ) : (
                  <Ionicons name="barbell-outline" size={20} color={Colors.textMuted} />
                )}
              </View>
              <View style={styles.exerciseInfo}>
                <TextInput
                  style={styles.exerciseNameInput}
                  value={ex.name}
                  onChangeText={(v) => {
                    updateExercise(ex.id, "name", v);
                    fetchGif(ex.id, v);
                  }}
                  placeholder="Exercise name"
                  placeholderTextColor={Colors.textMuted}
                />
                <Text style={styles.exerciseDetail}>
                  {ex.sets} sets × {ex.reps} reps · {ex.weight} kg
                </Text>
              </View>
              <View style={styles.exerciseActions}>
                <TouchableOpacity
                  hitSlop={8}
                  onPress={() => setExpandedExercise(expandedExercise === ex.id ? null : ex.id)}
                >
                  <Ionicons
                    name={expandedExercise === ex.id ? "chevron-up" : "pencil-outline"}
                    size={18}
                    color={expandedExercise === ex.id ? Colors.primary : Colors.textSecondary}
                  />
                </TouchableOpacity>
                <TouchableOpacity hitSlop={8} onPress={() => removeExercise(ex.id)}>
                  <Ionicons name="trash-outline" size={18} color={Colors.error} />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.addSetBtn} onPress={() => addSet(ex.id)}>
              <Text style={styles.addSetText}>+ ADD SET</Text>
            </TouchableOpacity>

            {expandedExercise === ex.id && (
              <View style={styles.inlineEditors}>
                <View style={styles.editorItem}>
                  <Text style={styles.editorLabel}>Sets</Text>
                  <View style={styles.editorRow}>
                    <TouchableOpacity onPress={() => updateExercise(ex.id, "sets", Math.max(1, ex.sets - 1))}>
                      <Ionicons name="remove-circle-outline" size={22} color={Colors.textMuted} />
                    </TouchableOpacity>
                    <Text style={styles.editorValue}>{ex.sets}</Text>
                    <TouchableOpacity onPress={() => updateExercise(ex.id, "sets", ex.sets + 1)}>
                      <Ionicons name="add-circle-outline" size={22} color={Colors.primary} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={styles.editorItem}>
                  <Text style={styles.editorLabel}>Reps</Text>
                  <View style={styles.editorRow}>
                    <TouchableOpacity onPress={() => updateExercise(ex.id, "reps", Math.max(1, ex.reps - 1))}>
                      <Ionicons name="remove-circle-outline" size={22} color={Colors.textMuted} />
                    </TouchableOpacity>
                    <Text style={styles.editorValue}>{ex.reps}</Text>
                    <TouchableOpacity onPress={() => updateExercise(ex.id, "reps", ex.reps + 1)}>
                      <Ionicons name="add-circle-outline" size={22} color={Colors.primary} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={styles.editorItem}>
                  <Text style={styles.editorLabel}>Weight</Text>
                  <View style={styles.editorRow}>
                    <TouchableOpacity onPress={() => updateExercise(ex.id, "weight", Math.max(0, ex.weight - 2.5))}>
                      <Ionicons name="remove-circle-outline" size={22} color={Colors.textMuted} />
                    </TouchableOpacity>
                    <Text style={styles.editorValue}>{ex.weight}</Text>
                    <TouchableOpacity onPress={() => updateExercise(ex.id, "weight", ex.weight + 2.5)}>
                      <Ionicons name="add-circle-outline" size={22} color={Colors.primary} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </View>
        ))}

        <TouchableOpacity style={styles.addExerciseBtn} onPress={addExercise}>
          <Ionicons name="add" size={20} color={Colors.primary} />
          <Text style={styles.addExerciseText}>Add Exercise</Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + Spacing.sm }]}>
        <View style={styles.estimateRow}>
          <Text style={styles.estimateLabel}>SESSION ESTIMATE</Text>
          <Text style={styles.estimateValue}>
            Total: {exercises.length} exercises · ~{Math.round(estimatedMinutes)} min
          </Text>
        </View>
        <TouchableOpacity
          style={styles.startBtn}
          activeOpacity={0.8}
          onPress={async () => {
            if (!routineName.trim()) {
              showAlert("Error", "Please enter a routine name first.");
              return;
            }
            if (exercises.some((e) => !e.name.trim())) {
              showAlert("Error", "Please fill in all exercise names.");
              return;
            }
            await handleSave();
          }}
        >
          <Text style={styles.startBtnText}>Start Workout</Text>
          <Ionicons name="arrow-forward" size={20} color={Colors.background} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.lg },
  headerTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.text },
  saveBtn: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.md, color: Colors.primary },

  scrollContent: { paddingBottom: 180 },

  label: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: Spacing.sm,
  },
  nameInput: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["2xl"],
    color: Colors.text,
    paddingVertical: Spacing.sm,
  },
  nameUnderline: { height: 3, width: 40, backgroundColor: Colors.primary, borderRadius: 2, marginBottom: Spacing.xl },

  goalRow: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm, marginBottom: Spacing.xl },
  goalChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  goalChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  goalText: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.textSecondary },
  goalTextActive: { color: Colors.background },

  listHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.md },
  itemCount: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textMuted },

  exerciseCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
    marginBottom: Spacing.md,
  },
  exerciseMain: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  dragHandle: { paddingRight: 4, alignItems: "center", gap: 2 },
  exerciseGifPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
  },
  exerciseGif: { width: 56, height: 56, borderRadius: BorderRadius.sm },
  exerciseInfo: { flex: 1 },
  exerciseNameInput: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes.md,
    color: Colors.text,
    padding: 0,
    marginBottom: 2,
  },
  exerciseDetail: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textMuted },
  exerciseActions: { flexDirection: "row", gap: Spacing.md },

  addSetBtn: {
    alignItems: "center",
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginTop: Spacing.sm,
  },
  addSetText: { fontFamily: Fonts.body.bold, fontSize: FontSizes.xs, color: Colors.textMuted, letterSpacing: 1 },

  inlineEditors: { flexDirection: "row", marginTop: Spacing.sm, gap: Spacing.sm },
  editorItem: { flex: 1, alignItems: "center" },
  editorLabel: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textMuted, marginBottom: 4 },
  editorRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  editorValue: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes.md,
    color: Colors.text,
    minWidth: 30,
    textAlign: "center",
  },

  addExerciseBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    borderStyle: "dashed",
  },
  addExerciseText: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.primary },

  bottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  estimateRow: { marginBottom: Spacing.md },
  estimateLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xxs,
    color: Colors.textMuted,
    letterSpacing: 1,
    marginBottom: 4,
  },
  estimateValue: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.md, color: Colors.text },
  startBtn: {
    backgroundColor: Colors.primary,
    height: 56,
    borderRadius: BorderRadius.md,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm,
  },
  startBtnText: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.background },
});
