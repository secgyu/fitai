import { useAlert } from "@/components/CustomAlert";
import StepHeader from "@/components/onboarding/StepHeader";
import Button from "@/components/ui/Button";
import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, updateDoc } from "firebase/firestore";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const DURATIONS = [30, 45, 60, 90];

export default function ProfileSetupScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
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
      showAlert("Error", "Failed to save profile. Please try again.");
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
        <Text style={styles.subtitle}>Let&apos;s refine your profile for high-{"\n"}precision AI calibration.</Text>

        <View style={styles.compactCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>YOUR AGE</Text>
            <Text style={styles.cardValue}>{age}</Text>
          </View>
          <View style={styles.sliderRow}>
            <TouchableOpacity style={styles.stepButton} onPress={() => setAge(Math.max(14, age - 1))}>
              <Ionicons name="remove" size={18} color={Colors.text} />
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
              <Ionicons name="add" size={18} color={Colors.background} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.row}>
          <View style={[styles.compactCard, styles.halfCard]}>
            <Text style={styles.cardLabelCenter}>HEIGHT</Text>
            <View style={styles.halfValueRow}>
              <Text style={styles.halfValue}>{height}</Text>
              <Text style={styles.halfUnit}>cm</Text>
            </View>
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
            <View style={styles.halfButtons}>
              <TouchableOpacity style={styles.miniButton} onPress={() => setHeight(Math.max(140, height - 1))}>
                <Ionicons name="remove" size={16} color={Colors.text} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.miniButton, styles.miniButtonPlus]}
                onPress={() => setHeight(Math.min(220, height + 1))}
              >
                <Ionicons name="add" size={16} color={Colors.background} />
              </TouchableOpacity>
            </View>
          </View>
          <View style={[styles.compactCard, styles.halfCard]}>
            <Text style={styles.cardLabelCenter}>WEIGHT</Text>
            <View style={styles.halfValueRow}>
              <Text style={styles.halfValue}>{weight.toFixed(1)}</Text>
              <Text style={styles.halfUnit}>kg</Text>
            </View>
            <Slider
              style={styles.sliderSmall}
              minimumValue={30}
              maximumValue={200}
              step={0.5}
              value={weight}
              onValueChange={(v: number) => setWeight(parseFloat(v.toFixed(1)))}
              minimumTrackTintColor={Colors.primary}
              maximumTrackTintColor={Colors.border}
              thumbTintColor={Colors.primary}
            />
            <View style={styles.halfButtons}>
              <TouchableOpacity
                style={styles.miniButton}
                onPress={() => setWeight(Math.max(30, parseFloat((weight - 0.5).toFixed(1))))}
              >
                <Ionicons name="remove" size={16} color={Colors.text} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.miniButton, styles.miniButtonPlus]}
                onPress={() => setWeight(Math.min(200, parseFloat((weight + 0.5).toFixed(1))))}
              >
                <Ionicons name="add" size={16} color={Colors.background} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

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
        <Button title="START TRAINING" onPress={handleFinish} loading={loading} />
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
  compactCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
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
    width: 36,
    height: 36,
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
    height: 36,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  halfCard: {
    flex: 1,
    marginBottom: 0,
    alignItems: "center",
  },
  cardLabelCenter: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1.2,
  },
  halfValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 3,
    marginVertical: Spacing.xs,
  },
  halfValue: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["2xl"],
    color: Colors.primary,
  },
  halfUnit: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  sliderSmall: {
    width: "100%",
    height: 28,
  },
  halfButtons: {
    flexDirection: "row",
    gap: Spacing["4xl"],
    marginTop: Spacing.xs,
  },
  miniButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
  },
  miniButtonPlus: {
    backgroundColor: Colors.primary,
  },
  durationSection: {
    marginTop: Spacing.xs,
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
    gap: Spacing.sm,
  },
  durationCard: {
    width: "47%",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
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
