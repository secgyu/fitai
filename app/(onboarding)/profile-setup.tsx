import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { doc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Colors, Fonts, FontSizes, Spacing, BorderRadius } from "@/constants/theme";
import Button from "@/components/ui/Button";
import StepHeader from "@/components/onboarding/StepHeader";

const DURATIONS = [30, 45, 60, 90];

export default function ProfileSetupScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    goal: string;
    level: string;
    env: string;
    equipment: string;
  }>();

  const [age, setAge] = useState(28);
  const [height, setHeight] = useState(178);
  const [weight, setWeight] = useState(74.5);
  const [duration, setDuration] = useState(45);
  const [loading, setLoading] = useState(false);

  const handleFinish = async () => {
    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        goal: params.goal,
        fitnessLevel: params.level,
        env: params.env,
        equipment: params.equipment ? params.equipment.split(",") : [],
        age,
        height,
        weight,
        preferredDuration: duration,
      });
      router.replace("/(tabs)");
    } catch {
      Alert.alert("Error", "Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StepHeader currentStep={4} totalSteps={4} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Almost there!</Text>
        <Text style={styles.subtitle}>Let's refine your profile for high-{"\n"}precision AI calibration.</Text>

        {/* Age */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>YOUR AGE</Text>
            <Text style={styles.cardValue}>{age}</Text>
          </View>
          <View style={styles.sliderRow}>
            <TouchableOpacity style={styles.stepButton} onPress={() => setAge(Math.max(14, age - 1))}>
              <Ionicons name="remove" size={20} color={Colors.text} />
            </TouchableOpacity>
            <Slider
              style={styles.slider}
              minimumValue={14}
              maximumValue={80}
              step={1}
              value={age}
              onValueChange={setAge}
              minimumTrackTintColor={Colors.primary}
              maximumTrackTintColor={Colors.border}
              thumbTintColor={Colors.primary}
            />
            <TouchableOpacity
              style={[styles.stepButton, styles.stepButtonPlus]}
              onPress={() => setAge(Math.min(80, age + 1))}
            >
              <Ionicons name="add" size={20} color={Colors.background} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Height & Weight */}
        <View style={styles.row}>
          <View style={[styles.card, styles.halfCard]}>
            <Text style={styles.cardLabelCenter}>HEIGHT (CM)</Text>
            <Text style={styles.bigValue}>{height}</Text>
            <Slider
              style={styles.sliderSmall}
              minimumValue={140}
              maximumValue={220}
              step={1}
              value={height}
              onValueChange={setHeight}
              minimumTrackTintColor={Colors.primary}
              maximumTrackTintColor={Colors.border}
              thumbTintColor={Colors.primary}
            />
          </View>
          <View style={[styles.card, styles.halfCard]}>
            <Text style={styles.cardLabelCenter}>WEIGHT (KG)</Text>
            <Text style={styles.bigValue}>{weight.toFixed(1)}</Text>
            <Slider
              style={styles.sliderSmall}
              minimumValue={30}
              maximumValue={200}
              step={0.5}
              value={weight}
              onValueChange={setWeight}
              minimumTrackTintColor={Colors.primary}
              maximumTrackTintColor={Colors.border}
              thumbTintColor={Colors.primary}
            />
          </View>
        </View>

        {/* Duration */}
        <View style={styles.durationSection}>
          <Text style={styles.durationTitle}>TRAINING SESSION DURATION</Text>
          <View style={styles.durationGrid}>
            {DURATIONS.map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.durationCard, duration === d && styles.durationCardSelected]}
                onPress={() => setDuration(d)}
                activeOpacity={0.7}
              >
                <Text style={[styles.durationValue, duration === d && styles.durationValueSelected]}>{d}</Text>
                <Text style={[styles.durationUnit, duration === d && styles.durationUnitSelected]}>MIN</Text>
                {duration === d && (
                  <View style={styles.durationCheck}>
                    <Ionicons name="checkmark-circle" size={18} color={Colors.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottom}>
        <Button title="START TRAINING  ⚡" onPress={handleFinish} loading={loading} />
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
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  cardLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
  },
  cardValue: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["2xl"],
    color: Colors.primary,
  },
  sliderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  stepButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
  },
  stepButtonPlus: {
    backgroundColor: Colors.primary,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  halfCard: {
    flex: 1,
    marginBottom: 0,
    alignItems: "center",
  },
  cardLabelCenter: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: Spacing.sm,
  },
  bigValue: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["3xl"],
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  sliderSmall: {
    width: "100%",
    height: 30,
  },
  durationSection: {
    marginTop: Spacing.sm,
  },
  durationTitle: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginBottom: Spacing.md,
  },
  durationGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  durationCard: {
    width: "47%",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  durationCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  durationValue: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["2xl"],
    color: Colors.textSecondary,
  },
  durationValueSelected: {
    color: Colors.primary,
  },
  durationUnit: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  durationUnitSelected: {
    color: Colors.primary,
  },
  durationCheck: {
    position: "absolute",
    top: 8,
    right: 8,
  },
  bottom: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.md,
  },
});
