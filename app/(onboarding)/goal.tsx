import { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import Button from "@/components/ui/Button";
import StepHeader from "@/components/onboarding/StepHeader";
import SelectionCard from "@/components/onboarding/SelectionCard";

const GOALS = [
  {
    id: "weight_loss",
    icon: "flame" as const,
    title: "Lose Weight",
    subtitle: "Burn fat & get lean",
  },
  {
    id: "muscle_gain",
    icon: "barbell" as const,
    title: "Build Muscle",
    subtitle: "Gain strength & size",
  },
  {
    id: "maintenance",
    icon: "heart" as const,
    title: "Stay Healthy",
    subtitle: "Maintain & feel great",
  },
];

export default function GoalScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <View style={styles.container}>
      <StepHeader currentStep={1} totalSteps={4} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>What&apos;s your goal?</Text>
        <Text style={styles.subtitle}>We&apos;ll build your perfect routine based{"\n"}on your choice.</Text>

        <View style={styles.cards}>
          {GOALS.map((goal) => (
            <SelectionCard
              key={goal.id}
              icon={goal.icon}
              title={goal.title}
              subtitle={goal.subtitle}
              selected={selected === goal.id}
              onPress={() => setSelected(goal.id)}
            />
          ))}
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipText}>FitAI uses advanced biomechanics to tailor your specific goal journey.</Text>
        </View>
      </ScrollView>

      <View style={styles.bottom}>
        <Button
          title="Continue"
          onPress={() =>
            router.push({
              pathname: "/(onboarding)/level",
              params: { goal: selected },
            })
          }
          disabled={!selected}
        />
        <Text style={styles.changeText}>YOU CAN CHANGE THIS LATER IN SETTINGS</Text>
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
  tipCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tipText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  bottom: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.md,
  },
  changeText: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    textAlign: "center",
    marginTop: Spacing.md,
    letterSpacing: 1,
  },
});
