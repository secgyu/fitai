import { useAlert } from "@/components/CustomAlert";
import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { useBookmarks } from "@/lib/bookmarks";
import { ExerciseDBItem, getExerciseImageUrl } from "@/lib/exercisedb";
import { auth, db } from "@/lib/firebase";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { collection, doc, getDoc, getDocs, query, setDoc, where } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Tab = "howto" | "tips" | "history";

interface HistoryEntry {
  date: Date;
  weight: number;
  reps: number;
}

export default function ExerciseDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ exercise: string }>();
  const [activeTab, setActiveTab] = useState<Tab>("howto");
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const exercise = useMemo<ExerciseDBItem | null>(() => {
    try {
      return JSON.parse(params.exercise ?? "null");
    } catch {
      return null;
    }
  }, [params.exercise]);

  useEffect(() => {
    if (!exercise) return;
    const user = auth.currentUser;
    if (!user) return;

    (async () => {
      const q = query(collection(db, "sessions"), where("userId", "==", user.uid));
      const snap = await getDocs(q);
      const entries: HistoryEntry[] = [];

      snap.forEach((docSnap) => {
        const data = docSnap.data();
        const date = data.startedAt?.toDate?.() ?? new Date();
        const exercises = data.exercises ?? [];
        for (const ex of exercises) {
          if (ex.name?.toLowerCase() === exercise.name?.toLowerCase()) {
            for (const set of ex.sets ?? []) {
              if (set.completed) {
                entries.push({ date, weight: set.weight, reps: set.reps });
              }
            }
          }
        }
      });

      entries.sort((a, b) => b.date.getTime() - a.date.getTime());
      setHistory(entries.slice(0, 10));
    })();
  }, [exercise]);

  const { isBookmarked: checkBookmarked, toggleBookmark } = useBookmarks();
  const { showAlert } = useAlert();

  if (!exercise) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }, styles.centered]}>
        <Text style={styles.emptyText}>Exercise not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const displayName = exercise.name.charAt(0).toUpperCase() + exercise.name.slice(1);
  const allMuscles = [exercise.target, ...exercise.secondaryMuscles];
  const lastSet = history.length > 0 ? history[0] : null;
  const maxWeight = history.length > 0 ? Math.max(...history.map((h) => h.weight)) : 0;

  const aiTip =
    exercise.instructions.length > 0
      ? `Focus on controlled movement — slow eccentric phase maximizes muscle activation for ${exercise.target}.`
      : null;

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {displayName}
        </Text>
        <TouchableOpacity
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          onPress={() => toggleBookmark(exercise.id)}
        >
          <Ionicons
            name={checkBookmarked(exercise.id) ? "bookmark" : "bookmark-outline"}
            size={22}
            color={checkBookmarked(exercise.id) ? Colors.primary : Colors.text}
          />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.gifContainer}>
          <Image
            source={{ uri: getExerciseImageUrl(exercise.id) }}
            style={[styles.gif, { mixBlendMode: "multiply" } as never]}
            resizeMode="contain"
          />
          <View style={styles.gifOverlay}>
            <View>
              <Text style={styles.overlayLabel}>PRIMARY MUSCLES</Text>
              <Text style={styles.overlayTitle}>
                {exercise.target.charAt(0).toUpperCase() + exercise.target.slice(1)}
              </Text>
            </View>
            <View style={styles.equipBadge}>
              <Text style={styles.equipText}>{exercise.equipment.toUpperCase()}</Text>
            </View>
          </View>
        </View>

        <View style={styles.muscleRow}>
          {allMuscles.map((m, i) => (
            <View key={i} style={[styles.muscleChip, i === 0 && styles.muscleChipPrimary]}>
              <Text style={[styles.muscleChipText, i === 0 && styles.muscleChipTextPrimary]}>{m}</Text>
            </View>
          ))}
        </View>

        <View style={styles.tabRow}>
          {(
            [
              ["howto", "How To"],
              ["tips", "Tips"],
              ["history", "My History"],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <TouchableOpacity
              key={key}
              style={[styles.tab, activeTab === key && styles.tabActive]}
              onPress={() => setActiveTab(key)}
            >
              <Text style={[styles.tabText, activeTab === key && styles.tabTextActive]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === "howto" && exercise.instructions.length > 0 && (
          <View style={styles.section}>
            {exercise.instructions.map((step, i) => (
              <View key={i} style={styles.stepCard}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        )}

        {activeTab === "tips" && (
          <View style={styles.section}>
            {aiTip && (
              <View style={styles.aiTipCard}>
                <View style={styles.aiTipHeader}>
                  <View style={styles.aiTipIcon}>
                    <Ionicons name="sparkles" size={14} color={Colors.primary} />
                  </View>
                  <Text style={styles.aiTipLabel}>AI PRO TIP</Text>
                </View>
                <Text style={styles.aiTipText}>&ldquo;{aiTip}&rdquo;</Text>
              </View>
            )}
            {exercise.description && (
              <View style={styles.descCard}>
                <Text style={styles.descTitle}>About</Text>
                <Text style={styles.descText}>{exercise.description}</Text>
              </View>
            )}
            {!aiTip && !exercise.description && (
              <Text style={styles.noDataText}>No tips available for this exercise.</Text>
            )}
          </View>
        )}

        {activeTab === "history" && (
          <View style={styles.section}>
            {history.length > 0 ? (
              <>
                <View style={styles.historyCard}>
                  <View style={styles.historyHeader}>
                    <Text style={styles.historyTitle}>My History</Text>
                    <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
                  </View>
                  <Text style={styles.historySubLabel}>YOUR LAST SESSION</Text>
                  <View style={styles.historyStats}>
                    <Text style={styles.historyBigValue}>
                      {lastSet?.weight} kg <Text style={styles.historyUnit}>x {lastSet?.reps} reps</Text>
                    </Text>
                  </View>
                  {maxWeight > 0 && (
                    <View style={styles.historyMaxRow}>
                      <Text style={styles.historyMaxLabel}>Personal Best</Text>
                      <Text style={styles.historyMaxValue}>{maxWeight} kg</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.recentLabel}>RECENT SETS</Text>
                {history.slice(0, 5).map((h, i) => (
                  <View key={i} style={styles.historySetRow}>
                    <Text style={styles.historySetDate}>
                      {h.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </Text>
                    <Text style={styles.historySetValue}>
                      {h.weight} kg x {h.reps}
                    </Text>
                  </View>
                ))}
              </>
            ) : (
              <View style={styles.noHistoryContainer}>
                <Ionicons name="time-outline" size={40} color={Colors.textMuted} />
                <Text style={styles.noDataText}>No history yet for this exercise</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <View style={[styles.bottomAction, { paddingBottom: insets.bottom + Spacing.sm }]}>
        <TouchableOpacity
          style={styles.addButton}
          activeOpacity={0.8}
          onPress={async () => {
            const user = auth.currentUser;
            if (!user || !exercise) return;
            const today = new Date().toISOString().split("T")[0];
            const workoutRef = doc(db, "users", user.uid, "workouts", today);
            const snap = await getDoc(workoutRef);
            const newExercise = {
              name: displayName,
              sets: 3,
              reps: "10",
              rest: "60s",
            };
            if (snap.exists()) {
              const data = snap.data();
              const existing = data.exercises || [];
              await setDoc(workoutRef, { ...data, exercises: [...existing, newExercise] }, { merge: true });
            } else {
              await setDoc(workoutRef, {
                title: "Custom Workout",
                exercises: [newExercise],
                createdAt: new Date(),
              });
            }
            showAlert("Added", `${displayName} has been added to today's workout.`, [
              { text: "OK", onPress: () => router.back() },
            ]);
          }}
        >
          <Ionicons name="add" size={20} color={Colors.background} />
          <Text style={styles.addButtonText}>Add to Workout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  centered: { justifyContent: "center", alignItems: "center" },
  emptyText: { fontFamily: Fonts.body.regular, fontSize: FontSizes.md, color: Colors.textSecondary },
  backLink: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.md, color: Colors.primary, marginTop: Spacing.md },

  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.md },
  headerTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text,
    flex: 1,
    textAlign: "center",
    textTransform: "capitalize",
    marginHorizontal: Spacing.sm,
  },

  scrollContent: { paddingBottom: 100 },

  gifContainer: {
    backgroundColor: Colors.placeholder,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    marginBottom: Spacing.md,
    position: "relative",
  },
  gif: { width: "100%", height: 260 },
  gifOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    padding: Spacing.md,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  overlayLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xxs,
    color: Colors.primary,
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  overlayTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text,
    textTransform: "capitalize",
  },
  equipBadge: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  equipText: { fontFamily: Fonts.body.bold, fontSize: FontSizes.xxs, color: Colors.textSecondary, letterSpacing: 0.5 },

  muscleRow: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm, marginBottom: Spacing.lg },
  muscleChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  muscleChipPrimary: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  muscleChipText: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    textTransform: "capitalize",
  },
  muscleChipTextPrimary: { color: Colors.background },

  tabRow: {
    flexDirection: "row",
    gap: Spacing.lg,
    marginBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: Spacing.sm,
  },
  tab: { paddingBottom: 4 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabText: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.textMuted },
  tabTextActive: { color: Colors.text },

  section: { marginBottom: Spacing.lg },
  stepCard: {
    flexDirection: "row",
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: `${Colors.primary}20`,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  stepNumberText: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.xs, color: Colors.primary },
  stepText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
    flex: 1,
  },

  aiTipCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: `${Colors.primary}30`,
    marginBottom: Spacing.md,
  },
  aiTipHeader: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, marginBottom: Spacing.sm },
  aiTipIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: `${Colors.primary}20`,
    justifyContent: "center",
    alignItems: "center",
  },
  aiTipLabel: { fontFamily: Fonts.body.bold, fontSize: FontSizes.xs, color: Colors.primary, letterSpacing: 1 },
  aiTipText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
    fontStyle: "italic",
  },

  descCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  descTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.sm,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  descText: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textSecondary, lineHeight: 22 },

  historyCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  historyTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.md, color: Colors.text },
  historySubLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xxs,
    color: Colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: Spacing.xs,
  },
  historyStats: { marginBottom: Spacing.sm },
  historyBigValue: { fontFamily: Fonts.heading.bold, fontSize: FontSizes["2xl"], color: Colors.text },
  historyUnit: { fontFamily: Fonts.body.medium, fontSize: FontSizes.sm, color: Colors.textSecondary },
  historyMaxRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  historyMaxLabel: { fontFamily: Fonts.body.medium, fontSize: FontSizes.sm, color: Colors.textSecondary },
  historyMaxValue: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.md, color: Colors.primary },

  recentLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginBottom: Spacing.sm,
  },
  historySetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  historySetDate: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textMuted },
  historySetValue: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.text },

  noHistoryContainer: { alignItems: "center", paddingVertical: Spacing["2xl"], gap: Spacing.md },
  noDataText: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textMuted, textAlign: "center" },

  bottomAction: {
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
  addButton: {
    backgroundColor: Colors.primary,
    height: 52,
    borderRadius: BorderRadius.md,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm,
  },
  addButtonText: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.md, color: Colors.background },
});
