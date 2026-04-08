import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";

interface StepHeaderProps {
  currentStep: number;
  totalSteps: number;
  onBack?: () => void;
}

export default function StepHeader({ currentStep, totalSteps, onBack }: StepHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.topRow}>
        {currentStep > 1 ? (
          <TouchableOpacity
            onPress={onBack ?? (() => router.back())}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-back" size={24} color={Colors.text} />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 24 }} />
        )}
        <Text style={styles.stepLabel}>
          STEP {currentStep} OF {totalSteps}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.progressRow}>
        {Array.from({ length: totalSteps }, (_, i) => (
          <View
            key={i}
            style={[
              styles.progressSegment,
              i < currentStep ? styles.progressActive : styles.progressInactive,
              i < totalSteps - 1 && { marginRight: 6 },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  stepLabel: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
  },
  progressRow: {
    flexDirection: "row",
  },
  progressSegment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
  },
  progressActive: {
    backgroundColor: Colors.primary,
  },
  progressInactive: {
    backgroundColor: Colors.border,
  },
});
