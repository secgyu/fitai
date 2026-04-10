import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";

const CHALLENGES = [
  { icon: "flame", title: "7-Day Streak", desc: "Work out 7 days in a row", progress: "3 / 7 days", pct: 43 },
  {
    icon: "barbell",
    title: "Volume King",
    desc: "Lift 10,000 kg total this week",
    progress: "6,240 / 10,000 kg",
    pct: 62,
  },
  {
    icon: "people",
    title: "Social Butterfly",
    desc: "Get 5 followers this month",
    progress: "2 / 5 followers",
    pct: 40,
  },
  {
    icon: "calendar",
    title: "Monthly Warrior",
    desc: "Complete 20 workouts this month",
    progress: "8 / 20 sessions",
    pct: 40,
  },
] as const;

export default function ChallengesTab() {
  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Ionicons name="trophy-outline" size={48} color={Colors.primary} />
        <Text style={styles.title}>Fitness Challenges</Text>
        <Text style={styles.subtitle}>Compete with friends and earn badges!</Text>
      </View>
      {CHALLENGES.map((c, i) => (
        <View key={i} style={styles.card}>
          <View style={styles.icon}>
            <Ionicons name={c.icon as keyof typeof Ionicons.glyphMap} size={22} color={Colors.primary} />
          </View>
          <View style={styles.info}>
            <Text style={styles.name}>{c.title}</Text>
            <Text style={styles.desc}>{c.desc}</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${c.pct}%` }]} />
            </View>
            <Text style={styles.progress}>{c.progress}</Text>
          </View>
        </View>
      ))}
      <Text style={styles.comingSoon}>More challenges coming soon!</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: Spacing.xl, paddingBottom: 120 },
  header: { alignItems: "center", paddingVertical: Spacing.xl, gap: Spacing.sm },
  title: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.xl, color: Colors.text },
  subtitle: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textMuted },
  card: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: `${Colors.primary}15`,
    justifyContent: "center",
    alignItems: "center",
  },
  info: { flex: 1 },
  name: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.md, color: Colors.text, marginBottom: 2 },
  desc: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },
  progressBar: { height: 6, backgroundColor: Colors.border, borderRadius: 3, marginBottom: 4 },
  progressFill: { height: 6, backgroundColor: Colors.primary, borderRadius: 3 },
  progress: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textSecondary },
  comingSoon: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    textAlign: "center",
    marginTop: Spacing.lg,
  },
});
