import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { db } from "@/lib/firebase";
import { ExerciseLog } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface SessionData {
  routineName: string;
  startedAt: Date;
  durationMin: number;
  totalVolume: number;
  totalSets: number;
  estimatedCalories: number;
  mood?: string;
  note?: string;
  exercises: ExerciseLog[];
}

const MOOD_ICON_MAP: Record<string, string> = {
  terrible: "sad-outline",
  bad: "thumbs-down-outline",
  okay: "hand-right-outline",
  good: "flame-outline",
  great: "trophy-outline",
};

export default function WorkoutDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [session, setSession] = useState<SessionData | null>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const snap = await getDoc(doc(db, "sessions", id));
      if (!snap.exists()) return;
      const data = snap.data();
      const exercises: ExerciseLog[] = data.exercises ?? data.exerciseLogs ?? [];
      const totalSets =
        data.totalSets ?? exercises.reduce((sum: number, ex: ExerciseLog) => sum + (ex.sets?.length || 0), 0);
      const durationMin = data.durationMin ?? (data.duration ? Math.round(data.duration / 60) : 0);
      setSession({
        routineName: data.routineName ?? data.title ?? "Workout",
        startedAt: (data.startedAt ?? data.date)?.toDate?.() ?? new Date(),
        durationMin,
        totalVolume: data.totalVolume ?? 0,
        totalSets,
        estimatedCalories: data.estimatedCalories ?? Math.round(durationMin * 5),
        mood: data.mood,
        note: data.note,
        exercises,
      });
    })();
  }, [id]);

  if (!session) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const dateStr = session.startedAt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {dateStr} — {session.routineName}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryMain}>
              <Text style={styles.summaryLabel}>SESSION DURATION</Text>
              <Text style={styles.summaryValue}>
                {session.durationMin} <Text style={styles.summaryUnit}>min</Text>
              </Text>
            </View>
            {session.mood && (
              <View style={styles.moodBadge}>
                <Ionicons
                  name={(MOOD_ICON_MAP[session.mood] ?? "happy-outline") as any}
                  size={20}
                  color={Colors.primary}
                />
                <Text style={styles.moodLabel}>
                  Mood: {session.mood.charAt(0).toUpperCase() + session.mood.slice(1)}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>VOLUME</Text>
              <Text style={styles.statValue}>
                {session.totalVolume.toLocaleString()} <Text style={styles.statUnit}>kg</Text>
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>SETS</Text>
              <Text style={styles.statValue}>{session.totalSets}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>ENERGY</Text>
              <Text style={styles.statValue}>
                {session.estimatedCalories} <Text style={styles.statUnit}>kcal</Text>
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>EXERCISE BREAKDOWN</Text>

        {session.exercises.map((ex, exIdx) => {
          const completedSets = ex.sets.filter((s) => s.completed);
          if (completedSets.length === 0) return null;

          return (
            <View key={exIdx} style={styles.exerciseCard}>
              <View style={styles.exerciseHeader}>
                <View>
                  <Text style={styles.exerciseName}>{ex.name}</Text>
                  <Text style={styles.exerciseMeta}>
                    {completedSets.length} Sets · {ex.targetMuscle}
                  </Text>
                </View>
              </View>

              {completedSets.map((set, sIdx) => (
                <View key={sIdx} style={styles.setRow}>
                  <Text style={styles.setNumber}>{set.setNumber}</Text>
                  <Text style={styles.setDetail}>{set.weight} kg</Text>
                  <Text style={styles.setDetail}>{set.reps} reps</Text>
                </View>
              ))}
            </View>
          );
        })}

        {session.note && (
          <View style={styles.noteCard}>
            <Text style={styles.noteLabel}>WORKOUT NOTES</Text>
            <Text style={styles.noteText}>{session.note}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.xl,
  },
  scrollContent: {
    paddingBottom: Spacing["3xl"],
  },
  loadingText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: Spacing["2xl"],
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  headerTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.md,
    color: Colors.primary,
  },

  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.xl,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.md,
  },
  summaryMain: {},
  summaryLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  summaryValue: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["3xl"],
    color: Colors.text,
  },
  summaryUnit: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.lg,
    color: Colors.textSecondary,
  },
  moodBadge: {
    backgroundColor: `${Colors.primary}20`,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  moodLabel: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.xs,
    color: Colors.primary,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statItem: {},
  statLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  statValue: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes.xl,
    color: Colors.text,
  },
  statUnit: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },

  sectionTitle: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginBottom: Spacing.md,
  },

  exerciseCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  exerciseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  exerciseName: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  exerciseMeta: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.xs,
    gap: Spacing.lg,
  },
  setNumber: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    width: 20,
  },
  setDetail: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    flex: 1,
  },

  noteCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: Spacing.md,
  },
  noteLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: Spacing.sm,
  },
  noteText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
