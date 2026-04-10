import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { addDoc, collection, getDocs, query, serverTimestamp, where } from "firebase/firestore";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Line, Path, Rect, Circle as SvgCircle } from "react-native-svg";

type Period = "1M" | "3M" | "6M" | "1Y";

interface SessionData {
  startedAt: Date;
  exercises: { name: string; targetMuscle: string; sets: { weight: number; reps: number; completed: boolean }[] }[];
  totalVolume: number;
}

const PERIODS: Period[] = ["1M", "3M", "6M", "1Y"];

function getPeriodDays(period: Period): number {
  switch (period) {
    case "1M":
      return 30;
    case "3M":
      return 90;
    case "6M":
      return 180;
    case "1Y":
      return 365;
  }
}

export default function ProgressScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [period, setPeriod] = useState<Period>("1M");
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [bodyWeights, setBodyWeights] = useState<{ date: Date; weight: number }[]>([]);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [weightInput, setWeightInput] = useState("");

  const loadData = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;
    setLoading(true);

    const days = getPeriodDays(period);
    const since = new Date();
    since.setDate(since.getDate() - days);

    const q = query(collection(db, "sessions"), where("userId", "==", user.uid));
    const snap = await getDocs(q);
    const records: SessionData[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const startedAt = data.startedAt?.toDate?.() ?? new Date();
      if (startedAt >= since) {
        records.push({
          startedAt,
          exercises: data.exercises ?? [],
          totalVolume: data.totalVolume ?? 0,
        });
      }
    });

    records.sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime());
    setSessions(records);

    const bwSnap = await getDocs(collection(db, "users", user.uid, "bodyRecords"));
    const weights: { date: Date; weight: number }[] = [];
    bwSnap.forEach((d) => {
      const data = d.data();
      const date = data.recordedAt?.toDate?.() ?? new Date();
      if (date >= since) weights.push({ date, weight: data.weight ?? 0 });
    });
    weights.sort((a, b) => a.date.getTime() - b.date.getTime());
    setBodyWeights(weights);

    setLoading(false);
  }, [period]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddWeight = async () => {
    const val = parseFloat(weightInput);
    if (isNaN(val) || val <= 0) return;
    const user = auth.currentUser;
    if (!user) return;
    await addDoc(collection(db, "users", user.uid, "bodyRecords"), {
      weight: val,
      recordedAt: serverTimestamp(),
    });
    setShowWeightModal(false);
    setWeightInput("");
    loadData();
  };

  const volumeDistribution = useMemo(() => {
    const map: Record<string, number> = {};
    let total = 0;
    for (const s of sessions) {
      for (const ex of s.exercises) {
        const muscle = ex.targetMuscle || "Other";
        const vol = ex.sets.filter((s) => s.completed).reduce((sum, s) => sum + s.weight * s.reps, 0);
        map[muscle] = (map[muscle] ?? 0) + vol;
        total += vol;
      }
    }
    return Object.entries(map)
      .map(([name, vol]) => ({ name, vol, pct: total > 0 ? Math.round((vol / total) * 100) : 0 }))
      .sort((a, b) => b.vol - a.vol)
      .slice(0, 5);
  }, [sessions]);

  const weeklyVolumes = useMemo(() => {
    if (sessions.length === 0) return [];
    const weeks: { label: string; volume: number }[] = [];
    const now = new Date();
    const count = period === "1M" ? 4 : period === "3M" ? 6 : period === "6M" ? 6 : 12;

    for (let i = count - 1; i >= 0; i--) {
      const end = new Date(now);
      end.setDate(end.getDate() - i * 7);
      const start = new Date(end);
      start.setDate(start.getDate() - 7);
      const vol = sessions
        .filter((s) => s.startedAt >= start && s.startedAt <= end)
        .reduce((sum, s) => sum + s.totalVolume, 0);
      weeks.push({ label: `W${count - i}`, volume: vol });
    }
    return weeks;
  }, [sessions, period]);

  const bestExercise = useMemo(() => {
    let best = { name: "N/A", max: 0 };
    for (const s of sessions) {
      for (const ex of s.exercises) {
        for (const set of ex.sets) {
          if (set.completed && set.weight > best.max) {
            best = { name: ex.name, max: set.weight };
          }
        }
      }
    }
    return best;
  }, [sessions]);

  const aiTip = useMemo(() => {
    if (volumeDistribution.length < 2) return null;
    const top = volumeDistribution[0];
    const bottom = volumeDistribution[volumeDistribution.length - 1];
    if (top.pct - bottom.pct > 15) {
      return `Consider increasing volume on ${bottom.name} by ${Math.round((top.pct - bottom.pct) / 2)}% to maintain symmetrical growth balance.`;
    }
    return `Great balance! Your volume distribution is well-maintained across muscle groups.`;
  }, [volumeDistribution]);

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }, styles.centered]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Progress</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Timeline Header */}
        <View style={styles.timelineRow}>
          <View>
            <Text style={styles.timelineLabel}>TIMELINE</Text>
            <Text style={styles.timelineTitle}>Active Growth</Text>
          </View>
          <View style={styles.periodRow}>
            {PERIODS.map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.periodChip, period === p && styles.periodChipActive]}
                onPress={() => setPeriod(p)}
              >
                <Text style={[styles.periodText, period === p && styles.periodTextActive]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Body Weight Chart */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>BODY WEIGHT</Text>
            <TouchableOpacity style={styles.addWeightBtn} onPress={() => setShowWeightModal(true)}>
              <Ionicons name="add" size={16} color={Colors.primary} />
              <Text style={styles.addWeightText}>Log</Text>
            </TouchableOpacity>
            {bodyWeights.length >= 2 && (
              <View style={styles.changeBadge}>
                <Ionicons
                  name={
                    bodyWeights[bodyWeights.length - 1].weight <= bodyWeights[0].weight
                      ? "trending-down"
                      : "trending-up"
                  }
                  size={14}
                  color={Colors.primary}
                />
                <Text style={styles.changeText}>
                  {(
                    ((bodyWeights[bodyWeights.length - 1].weight - bodyWeights[0].weight) / bodyWeights[0].weight) *
                    100
                  ).toFixed(1)}
                  %
                </Text>
              </View>
            )}
          </View>
          {bodyWeights.length > 0 ? (
            <>
              <Text style={styles.bigValue}>
                {bodyWeights[bodyWeights.length - 1].weight.toFixed(1)} <Text style={styles.bigUnit}>kg</Text>
              </Text>
              <LineChart data={bodyWeights.map((w) => w.weight)} />
            </>
          ) : (
            <Text style={styles.noDataText}>No body weight records yet</Text>
          )}
        </View>

        {/* Strength Peak */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>STRENGTH PEAK</Text>
          <Text style={styles.cardSubtitle}>1RM {bestExercise.name}</Text>
          {weeklyVolumes.length > 0 ? (
            <>
              <BarChart data={weeklyVolumes} />
              <View style={styles.currentMaxRow}>
                <Text style={styles.currentMaxLabel}>Current Max</Text>
                <Text style={styles.currentMaxValue}>
                  {bestExercise.max.toFixed(1)} <Text style={styles.bigUnit}>kg</Text>
                </Text>
              </View>
            </>
          ) : (
            <Text style={styles.noDataText}>No workout data yet</Text>
          )}
        </View>

        {/* Volume Distribution */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>VOLUME DISTRIBUTION</Text>
          {volumeDistribution.length > 0 ? (
            volumeDistribution.map((item) => (
              <View key={item.name} style={styles.volRow}>
                <Text style={styles.volName}>{item.name.toUpperCase()}</Text>
                <View style={styles.volBarBg}>
                  <View style={[styles.volBarFill, { width: `${item.pct}%` }]} />
                </View>
                <Text style={styles.volPct}>{item.pct}%</Text>
              </View>
            ))
          ) : (
            <Text style={styles.noDataText}>No volume data yet</Text>
          )}
        </View>

        {/* AI Recommendation */}
        {aiTip && (
          <View style={styles.aiCard}>
            <View style={styles.aiHeader}>
              <View style={styles.aiIcon}>
                <Ionicons name="sparkles" size={16} color={Colors.primary} />
              </View>
              <Text style={styles.aiTitle}>AI Recommendation</Text>
            </View>
            <Text style={styles.aiText}>{aiTip}</Text>
          </View>
        )}
      </ScrollView>

      <Modal visible={showWeightModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Log Body Weight</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. 72.5"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
              value={weightInput}
              onChangeText={setWeightInput}
              autoFocus
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => {
                  setShowWeightModal(false);
                  setWeightInput("");
                }}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSaveBtn} onPress={handleAddWeight}>
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function LineChart({ data }: { data: number[] }) {
  if (data.length < 2) return null;
  const W = 300,
    H = 80,
    PAD = 10;
  const min = Math.min(...data) - 1;
  const max = Math.max(...data) + 1;
  const range = max - min || 1;

  const points = data.map((v, i) => ({
    x: PAD + (i / (data.length - 1)) * (W - PAD * 2),
    y: PAD + (1 - (v - min) / range) * (H - PAD * 2),
  }));

  const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");

  return (
    <View style={{ alignItems: "center", marginTop: Spacing.sm }}>
      <Svg width={W} height={H}>
        <Path d={d} stroke={Colors.primary} strokeWidth={2.5} fill="none" />
        <SvgCircle cx={points[points.length - 1].x} cy={points[points.length - 1].y} r={4} fill={Colors.primary} />
      </Svg>
    </View>
  );
}

function BarChart({ data }: { data: { label: string; volume: number }[] }) {
  const W = 300,
    H = 120,
    PAD = 20;
  const maxVol = Math.max(...data.map((d) => d.volume)) || 1;
  const barW = Math.min(36, (W - PAD * 2) / data.length - 8);

  return (
    <View style={{ alignItems: "center", marginVertical: Spacing.sm }}>
      <Svg width={W} height={H + 20}>
        <Line x1={PAD} y1={H} x2={W - PAD} y2={H} stroke={Colors.border} strokeWidth={1} />
        {data.map((item, i) => {
          const barH = (item.volume / maxVol) * (H - PAD);
          const x = PAD + i * ((W - PAD * 2) / data.length) + ((W - PAD * 2) / data.length - barW) / 2;
          const y = H - barH;
          const isLast = i === data.length - 1;
          return (
            <View key={i}>
              <Rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={4}
                fill={isLast ? Colors.primary : `${Colors.primary}60`}
              />
            </View>
          );
        })}
      </Svg>
      <View style={{ flexDirection: "row", width: W, paddingHorizontal: PAD }}>
        {data.map((item, i) => (
          <Text
            key={i}
            style={{
              flex: 1,
              textAlign: "center",
              fontFamily: Fonts.body.medium,
              fontSize: FontSizes.xxs,
              color: Colors.textMuted,
            }}
          >
            {item.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  centered: { justifyContent: "center", alignItems: "center" },
  scrollContent: { paddingBottom: Spacing["3xl"] },

  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.lg },
  headerTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.md, color: Colors.primary },

  timelineRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: Spacing.lg,
  },
  timelineLabel: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    letterSpacing: 1,
    marginBottom: 2,
  },
  timelineTitle: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.xl, color: Colors.text },
  periodRow: { flexDirection: "row", gap: 4 },
  periodChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
  },
  periodChipActive: { backgroundColor: Colors.primary },
  periodText: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.xs, color: Colors.textSecondary },
  periodTextActive: { color: Colors.background },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.xs },
  cardLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginBottom: Spacing.xs,
  },
  cardSubtitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  changeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: `${Colors.primary}20`,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  changeText: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.xs, color: Colors.primary },

  bigValue: { fontFamily: Fonts.heading.bold, fontSize: FontSizes["3xl"], color: Colors.text },
  bigUnit: { fontFamily: Fonts.body.medium, fontSize: FontSizes.lg, color: Colors.textSecondary },
  noDataText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    textAlign: "center",
    paddingVertical: Spacing.lg,
  },

  currentMaxRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  currentMaxLabel: { fontFamily: Fonts.body.medium, fontSize: FontSizes.sm, color: Colors.textSecondary },
  currentMaxValue: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.xl, color: Colors.text },

  volRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, marginBottom: Spacing.md },
  volName: { fontFamily: Fonts.body.bold, fontSize: FontSizes.xs, color: Colors.text, width: 60, letterSpacing: 0.5 },
  volBarBg: { flex: 1, height: 8, backgroundColor: Colors.surfaceLight, borderRadius: 4, overflow: "hidden" },
  volBarFill: { height: "100%", backgroundColor: Colors.primary, borderRadius: 4 },
  volPct: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.xs,
    color: Colors.primary,
    width: 36,
    textAlign: "right",
  },

  aiCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: `${Colors.primary}30`,
    marginBottom: Spacing.md,
  },
  aiHeader: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, marginBottom: Spacing.sm },
  aiIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${Colors.primary}20`,
    justifyContent: "center",
    alignItems: "center",
  },
  aiTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.sm, color: Colors.primary },
  aiText: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textSecondary, lineHeight: 22 },

  addWeightBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  addWeightText: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.xs, color: Colors.primary },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  modalCard: {
    width: "100%",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    marginBottom: Spacing.lg,
    textAlign: "center",
  },
  modalInput: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["2xl"],
    color: Colors.text,
    textAlign: "center",
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.xl,
  },
  modalBtns: { flexDirection: "row", gap: Spacing.md },
  modalCancelBtn: {
    flex: 1,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalCancelText: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.md, color: Colors.textSecondary },
  modalSaveBtn: {
    flex: 1,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
  },
  modalSaveText: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.md, color: Colors.background },
});
