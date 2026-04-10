import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { collection, getDocs, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Session {
  id: string;
  routineName?: string;
  title?: string;
  durationMin?: number;
  duration?: number;
  totalVolume?: number;
  totalSets?: number;
  mood?: number | string;
  date?: any;
  createdAt?: any;
}

const MOOD_ICONS: Record<string | number, string> = {
  1: "sad-outline",
  2: "thumbs-down-outline",
  3: "hand-right-outline",
  4: "flame-outline",
  5: "trophy-outline",
  terrible: "sad-outline",
  bad: "thumbs-down-outline",
  okay: "hand-right-outline",
  good: "flame-outline",
  great: "trophy-outline",
};

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function WorkoutHistoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    (async () => {
      try {
        const q = query(collection(db, "sessions"), where("userId", "==", uid));
        const snap = await getDocs(q);
        const data = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as Session)
          .sort((a, b) => {
            const dateA = a.date?.toMillis?.() || a.createdAt?.toMillis?.() || 0;
            const dateB = b.date?.toMillis?.() || b.createdAt?.toMillis?.() || 0;
            return dateB - dateA;
          });
        setSessions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const renderItem = ({ item }: { item: Session }) => {
    const date = item.date?.toDate?.() || item.createdAt?.toDate?.() || new Date();
    const moodIcon = MOOD_ICONS[item.mood ?? 3] || "hand-right-outline";

    return (
      <TouchableOpacity
        style={styles.sessionCard}
        activeOpacity={0.7}
        onPress={() => router.push({ pathname: "/workout/detail", params: { id: item.id } })}
      >
        <View style={styles.sessionLeft}>
          <View style={styles.moodIcon}>
            <Ionicons name={moodIcon as any} size={18} color={Colors.primary} />
          </View>
          <View style={styles.sessionInfo}>
            <Text style={styles.sessionTitle}>{item.routineName || item.title || "Workout"}</Text>
            <Text style={styles.sessionDate}>{formatDate(date)}</Text>
          </View>
        </View>
        <View style={styles.sessionRight}>
          <View style={styles.sessionStat}>
            <Text style={styles.statValue}>
              {item.durationMin || (item.duration ? Math.round(item.duration / 60) : "—")}
            </Text>
            <Text style={styles.statUnit}>min</Text>
          </View>
          <View style={styles.sessionStat}>
            <Text style={styles.statValue}>{item.totalVolume?.toLocaleString() || "—"}</Text>
            <Text style={styles.statUnit}>kg</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Workout History</Text>
        <Text style={styles.countBadge}>{sessions.length}</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="barbell-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No workouts yet</Text>
              <Text style={styles.emptySubtext}>Start your first workout!</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  headerTitle: {
    flex: 1,
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
  countBadge: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes.sm,
    color: Colors.primary,
    backgroundColor: `${Colors.primary}15`,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },

  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  listContent: { paddingBottom: Spacing["3xl"] },

  sessionCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  sessionLeft: { flexDirection: "row", alignItems: "center", gap: Spacing.md, flex: 1 },
  moodIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${Colors.primary}15`,
    justifyContent: "center",
    alignItems: "center",
  },
  sessionInfo: { flex: 1 },
  sessionTitle: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.text },
  sessionDate: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textMuted },
  sessionRight: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
  sessionStat: { alignItems: "center" },
  statValue: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.sm, color: Colors.text },
  statUnit: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xxs, color: Colors.textMuted },

  emptyState: { alignItems: "center", paddingTop: 60, gap: Spacing.sm },
  emptyText: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.md, color: Colors.textSecondary },
  emptySubtext: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textMuted },
});
