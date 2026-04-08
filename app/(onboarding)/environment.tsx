import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Fonts, FontSizes, Spacing, BorderRadius } from "@/constants/theme";
import Button from "@/components/ui/Button";
import StepHeader from "@/components/onboarding/StepHeader";

const ENVIRONMENTS = [
  { id: "gym", icon: "barbell" as const, label: "Gym" },
  { id: "home", icon: "home" as const, label: "Home" },
];

const EQUIPMENT = ["Barbell", "Dumbbell", "Machine", "Cables", "Bodyweight", "Kettlebell", "Bands"];

export default function EnvironmentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ goal: string; level: string }>();
  const [selectedEnv, setSelectedEnv] = useState<string | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);

  const toggleEquipment = (item: string) => {
    setSelectedEquipment((prev) => (prev.includes(item) ? prev.filter((e) => e !== item) : [...prev, item]));
  };

  return (
    <View style={styles.container}>
      <StepHeader currentStep={3} totalSteps={4} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>
          Where do you{"\n"}
          <Text style={styles.accent}>work out</Text>?
        </Text>
        <Text style={styles.subtitle}>
          Select your primary training environment{"\n"}to tailor your equipment suggestions.
        </Text>

        <View style={styles.envRow}>
          {ENVIRONMENTS.map((env) => (
            <TouchableOpacity
              key={env.id}
              style={[styles.envCard, selectedEnv === env.id && styles.envCardSelected]}
              onPress={() => setSelectedEnv(env.id)}
              activeOpacity={0.7}
            >
              <View style={[styles.envIcon, selectedEnv === env.id && styles.envIconSelected]}>
                <Ionicons
                  name={env.icon}
                  size={28}
                  color={selectedEnv === env.id ? Colors.background : Colors.primary}
                />
              </View>
              <Text style={styles.envLabel}>{env.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.equipmentSection}>
          <View style={styles.equipmentHeader}>
            <Text style={styles.equipmentTitle}>AVAILABLE EQUIPMENT</Text>
            <Text style={styles.equipmentCount}>{selectedEquipment.length} SELECTED</Text>
          </View>
          <View style={styles.chipRow}>
            {EQUIPMENT.map((item) => {
              const isSelected = selectedEquipment.includes(item);
              return (
                <TouchableOpacity
                  key={item}
                  style={[styles.chip, isSelected && styles.chipSelected]}
                  onPress={() => toggleEquipment(item)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{item}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {selectedEnv && (
          <View style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Ionicons name="sparkles" size={18} color={Colors.primary} />
            </View>
            <View style={styles.tipContent}>
              <Text style={styles.tipLabel}>AI RECOMMENDATION</Text>
              <Text style={styles.tipText}>
                {selectedEnv === "home"
                  ? "Training at home? I'll prioritize high-intensity bodyweight movements and dumbbell variations to maximize your space."
                  : "Gym access unlocks the full range of equipment. I'll optimize compound and isolation movements for maximum results."}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.bottom}>
        <Button
          title="CONTINUE  →"
          onPress={() =>
            router.push({
              pathname: "/(onboarding)/profile-setup",
              params: {
                goal: params.goal,
                level: params.level,
                env: selectedEnv,
                equipment: selectedEquipment.join(","),
              },
            })
          }
          disabled={!selectedEnv}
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
  envRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  envCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: Spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    aspectRatio: 1,
  },
  envCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  envIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  envIconSelected: {
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  envLabel: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  equipmentSection: {
    marginBottom: Spacing.xl,
  },
  equipmentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  equipmentTitle: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
  },
  equipmentCount: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.xs,
    color: Colors.primary,
    letterSpacing: 1,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  chipTextSelected: {
    color: Colors.background,
  },
  tipCard: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  tipIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${Colors.primary}20`,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  tipContent: {
    flex: 1,
  },
  tipLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.primary,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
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
});
