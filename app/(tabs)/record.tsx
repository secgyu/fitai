import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { collection, getDocs, query, where } from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface SessionRecord {
  id: string;
  routineName: string;
  startedAt: Date;
  durationMin: number;
  totalVolume: number;
  totalSets: number;
  estimatedCalories: number;
  mood?: string;
}

const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1;
}

export default function RecordScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [workoutDays, setWorkoutDays] = useState<Set<number>>(new Set());
  const [streak, setStreak] = useState(0);

  const monthName = new Date(viewYear, viewMonth).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const loadSessions = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;

    const startOfMonth = new Date(viewYear, viewMonth, 1);
    const endOfMonth = new Date(viewYear, viewMonth + 1, 0, 23, 59, 59);

    const q = query(collection(db, "sessions"), where("userId", "==", user.uid));

    const snap = await getDocs(q);
    const records: SessionRecord[] = [];
    const days = new Set<number>();

    const allDates: string[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const startedAt: Date = (data.startedAt ?? data.date)?.toDate?.() ?? new Date();
      const dateStr = `${startedAt.getFullYear()}-${startedAt.getMonth()}-${startedAt.getDate()}`;
      allDates.push(dateStr);

      if (startedAt >= startOfMonth && startedAt <= endOfMonth) {
        days.add(startedAt.getDate());
        const dur = data.durationMin ?? (data.duration ? Math.round(data.duration / 60) : 0);
        const exercises = data.exercises ?? data.exerciseLogs ?? [];
        const totalSets =
          data.totalSets ??
          exercises.reduce((s: number, ex: { sets?: { length: number }[] }) => s + (ex.sets?.length || 0), 0);
        records.push({
          id: docSnap.id,
          routineName: data.routineName ?? data.title ?? "Workout",
          startedAt,
          durationMin: dur,
          totalVolume: data.totalVolume ?? 0,
          totalSets,
          estimatedCalories: data.estimatedCalories ?? Math.round(dur * 5),
          mood: data.mood,
        });
      }
    });

    records.sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
    setSessions(records);
    setWorkoutDays(days);

    const uniqueDates = [...new Set(allDates)].sort().reverse();
    const todayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    let s = 0;
    let checkDate = new Date(now);
    if (!uniqueDates.includes(todayKey)) {
      checkDate.setDate(checkDate.getDate() - 1);
    }
    for (let i = 0; i < 365; i++) {
      const key = `${checkDate.getFullYear()}-${checkDate.getMonth()}-${checkDate.getDate()}`;
      if (uniqueDates.includes(key)) {
        s++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    setStreak(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewYear, viewMonth]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const goMonth = (dir: number) => {
    const d = new Date(viewYear, viewMonth + dir, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const totalDays = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);
  const today = now.getDate();
  const isCurrentMonth = viewYear === now.getFullYear() && viewMonth === now.getMonth();

  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) calendarCells.push(null);
  for (let d = 1; d <= totalDays; d++) calendarCells.push(d);

  const totalCalories = sessions.reduce((s, r) => s + r.estimatedCalories, 0);

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.md }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.pageTitle}>My Records</Text>

        <View style={styles.calendarHeader}>
          <Text style={styles.monthLabel}>{monthName}</Text>
          <View style={styles.navButtons}>
            <TouchableOpacity onPress={() => goMonth(-1)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="chevron-back" size={20} color={Colors.text} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goMonth(1)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="chevron-forward" size={20} color={Colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.weekRow}>
          {WEEKDAYS.map((d) => (
            <Text key={d} style={styles.weekLabel}>
              {d}
            </Text>
          ))}
        </View>

        <View style={styles.calendarGrid}>
          {calendarCells.map((day, i) => {
            const isToday = isCurrentMonth && day === today;
            const hasWorkout = day !== null && workoutDays.has(day);

            return (
              <View key={i} style={styles.dayCell}>
                {day !== null ? (
                  <View style={[styles.dayCircle, isToday && styles.dayToday, hasWorkout && styles.dayWorkout]}>
                    <Text style={[styles.dayText, isToday && styles.dayTextToday, hasWorkout && styles.dayTextWorkout]}>
                      {day}
                    </Text>
                    {hasWorkout && <View style={styles.dayDot} />}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        <View style={styles.streakCard}>
          <View>
            <Text style={styles.streakLabel}>CURRENT STREAK</Text>
            <Text style={styles.streakValue}>{streak} Days</Text>
          </View>
          <Ionicons name="flame" size={40} color={`${Colors.primary}40`} />
        </View>

        <View style={styles.statsRow}>
          <View style={styles.miniStat}>
            <Text style={styles.miniStatLabel}>WORKOUTS</Text>
            <Text style={styles.miniStatValue}>
              {sessions.length} <Text style={styles.miniStatUnit}>Sessions</Text>
            </Text>
          </View>
          <View style={styles.miniStat}>
            <Text style={styles.miniStatLabel}>CALORIES</Text>
            <Text style={styles.miniStatValue}>
              {totalCalories >= 1000 ? `${(totalCalories / 1000).toFixed(1)}k` : totalCalories}{" "}
              <Text style={styles.miniStatUnit}>kCal</Text>
            </Text>
          </View>
        </View>

        {/* Progress Analytics */}
        <TouchableOpacity
          style={styles.progressButton}
          activeOpacity={0.7}
          onPress={() => router.push("/record/progress")}
        >
          <View style={styles.progressLeft}>
            <Ionicons name="analytics-outline" size={20} color={Colors.primary} />
            <View>
              <Text style={styles.progressTitle}>Progress Analytics</Text>
              <Text style={styles.progressSubtitle}>Charts, trends & AI insights</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </TouchableOpacity>

        <View style={styles.recentHeader}>
          <Text style={styles.recentTitle}>Recent Sessions</Text>
        </View>

        {sessions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="barbell-outline" size={32} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No workouts this month</Text>
          </View>
        ) : (
          sessions.slice(0, 5).map((s) => (
            <TouchableOpacity
              key={s.id}
              style={styles.sessionCard}
              activeOpacity={0.7}
              onPress={() => router.push({ pathname: "/workout/detail", params: { id: s.id } })}
            >
              <View style={styles.sessionInfo}>
                <Text style={styles.sessionDate}>
                  {s.startedAt.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase()}
                  {" · "}
                  {s.startedAt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                </Text>
                <Text style={styles.sessionName}>{s.routineName}</Text>
                <View style={styles.sessionStats}>
                  <Text style={styles.sessionStat}>{s.durationMin}m</Text>
                  <Text style={styles.sessionStat}>{s.estimatedCalories} kCal</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          ))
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
  pageTitle: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["2xl"],
    color: Colors.text,
    marginBottom: Spacing.lg,
  },

  // Calendar
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  monthLabel: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
  navButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: Spacing.sm,
  },
  weekLabel: {
    flex: 1,
    textAlign: "center",
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: Spacing.lg,
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  dayToday: {
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  dayWorkout: {
    backgroundColor: Colors.primary,
  },
  dayText: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  dayTextToday: {
    color: Colors.primary,
    fontFamily: Fonts.body.bold,
  },
  dayTextWorkout: {
    color: Colors.background,
    fontFamily: Fonts.body.bold,
  },
  dayDot: {
    position: "absolute",
    bottom: 2,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.background,
  },

  // Streak
  streakCard: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  streakLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: `${Colors.background}CC`,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  streakValue: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["3xl"],
    color: Colors.background,
  },

  // Stats
  statsRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  miniStat: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  miniStatLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  miniStatValue: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["2xl"],
    color: Colors.text,
  },
  miniStatUnit: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },

  progressButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: `${Colors.primary}30`,
    marginBottom: Spacing.xl,
  },
  progressLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  progressTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  progressSubtitle: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },

  // Recent Sessions
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  recentTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
  sessionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionDate: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  sessionName: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  sessionStats: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  sessionStat: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: Spacing["2xl"],
    gap: Spacing.md,
  },
  emptyText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
});
