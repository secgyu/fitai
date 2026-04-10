import { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Fonts, FontSizes, Spacing, BorderRadius } from "@/constants/theme";
import Button from "@/components/ui/Button";
import StepHeader from "@/components/onboarding/StepHeader";
import SelectionCard from "@/components/onboarding/SelectionCard";

const LEVELS = [
  {
    id: "beginner",
    icon: "flash" as const,
    title: "Beginner",
    subtitle: "0 - 6 months experience",
    bars: 1,
  },
  {
    id: "intermediate",
    icon: "flash" as const,
    title: "Intermediate",
    subtitle: "6mo - 2 years experience",
    bars: 2,
  },
  {
    id: "advanced",
    icon: "shield" as const,
    title: "Advanced",
    subtitle: "2+ years experience",
    bars: 3,
  },
];

function LevelBars({ count, active }: { count: number; active: boolean }) {
  return (
    <View style={levelStyles.container}>
      {[1, 2, 3].map((i) => (
        <View
          key={i}
          style={[
            levelStyles.bar,
            { height: 8 + i * 6 },
            i <= count
              ? { backgroundColor: active ? Colors.primary : Colors.textMuted }
              : { backgroundColor: Colors.border },
          ]}
        />
      ))}
    </View>
  );
}

const levelStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 3,
  },
  bar: {
    width: 6,
    borderRadius: 2,
  },
});

export default function LevelScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ goal: string }>();
  const [selected, setSelected] = useState<string | null>(null);

  const selectedLevel = LEVELS.find((l) => l.id === selected);

  return (
    <View style={styles.container}>
      <StepHeader currentStep={2} totalSteps={4} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>
          What&apos;s your <Text style={styles.accent}>level</Text>?
        </Text>
        <Text style={styles.subtitle}>
          Select the tier that matches your current{"\n"}physical capacity and experience.
        </Text>

        <View style={styles.cards}>
          {LEVELS.map((level) => (
            <SelectionCard
              key={level.id}
              icon={level.icon}
              title={level.title}
              subtitle={level.subtitle}
              selected={selected === level.id}
              onPress={() => setSelected(level.id)}
              rightElement={<LevelBars count={level.bars} active={selected === level.id} />}
            />
          ))}
        </View>

        {selected && (
          <View style={styles.insightCard}>
            <View style={styles.insightIcon}>
              <Ionicons name="sparkles" size={18} color={Colors.primary} />
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightLabel}>FITAI INSIGHT</Text>
              <Text style={styles.insightText}>
                Selecting <Text style={styles.insightHighlight}>{selectedLevel?.title}</Text>{" "}
                {selected === "beginner"
                  ? "starts you with foundational movements and progressive overload to build a safe training base."
                  : selected === "intermediate"
                    ? "optimizes your plan for hypertrophy-focused compound lifts while managing recovery cycles."
                    : "unlocks advanced periodization, drop sets, and specialized split routines."}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.bottom}>
        <Button
          title="Continue  →"
          onPress={() =>
            router.push({
              pathname: "/(onboarding)/environment",
              params: { goal: params.goal, level: selected },
            })
          }
          disabled={!selected}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  scrollContent: {
    paddingBottom: Spacing.lg,
  },
  title: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["3xl"],
    color: Colors.text,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  accent: {
    color: Colors.primary,
  },
  subtitle: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    lineHeight: 24,
    marginBottom: Spacing.xl,
  },
  cards: {
    marginBottom: Spacing.lg,
  },
  insightCard: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  insightIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${Colors.primary}20`,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  insightContent: {
    flex: 1,
  },
  insightLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.primary,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  insightText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  insightHighlight: {
    fontFamily: Fonts.body.bold,
    color: Colors.primary,
  },
  bottom: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.md,
  },
});
