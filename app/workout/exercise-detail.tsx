import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { ExerciseDBItem, getExerciseImageUrl } from "@/lib/exercisedb";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ExerciseDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ exercise: string }>();

  const exercise = useMemo<ExerciseDBItem | null>(() => {
    try {
      return JSON.parse(params.exercise ?? "null");
    } catch {
      return null;
    }
  }, [params.exercise]);

  if (!exercise) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }, styles.centered]}>
        <Text style={styles.emptyText}>Exercise not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const displayName = exercise.name.charAt(0).toUpperCase() + exercise.name.slice(1);

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {displayName}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.gifContainer}>
          <Image source={{ uri: getExerciseImageUrl(exercise.id) }} style={[styles.gif, { mixBlendMode: "multiply" } as any]} resizeMode="contain" />
        </View>

        <View style={styles.tagsRow}>
          <View style={styles.infoTag}>
            <Ionicons name="body-outline" size={14} color={Colors.primary} />
            <Text style={styles.infoTagText}>{exercise.bodyPart}</Text>
          </View>
          <View style={styles.infoTag}>
            <Ionicons name="locate-outline" size={14} color={Colors.primary} />
            <Text style={styles.infoTagText}>{exercise.target}</Text>
          </View>
          <View style={styles.infoTag}>
            <Ionicons name="barbell-outline" size={14} color={Colors.primary} />
            <Text style={styles.infoTagText}>{exercise.equipment}</Text>
          </View>
        </View>

        {/* Secondary Muscles */}
        {exercise.secondaryMuscles.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>SECONDARY MUSCLES</Text>
            <View style={styles.muscleRow}>
              {exercise.secondaryMuscles.map((m, i) => (
                <View key={i} style={styles.muscleChip}>
                  <Text style={styles.muscleChipText}>{m}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {exercise.instructions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>HOW TO PERFORM</Text>
            {exercise.instructions.map((step, i) => (
              <View key={i} style={styles.stepRow}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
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
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },
  backLink: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.md,
    color: Colors.primary,
    marginTop: Spacing.md,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  headerTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text,
    flex: 1,
    textAlign: "center",
    textTransform: "capitalize",
    marginHorizontal: Spacing.sm,
  },

  scrollContent: {
    paddingBottom: Spacing["3xl"],
  },

  gifContainer: {
    backgroundColor: "#808080",
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    marginBottom: Spacing.lg,
  },
  gif: {
    width: "100%",
    height: 280,
  },

  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  infoTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: `${Colors.primary}15`,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  infoTagText: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.xs,
    color: Colors.primary,
    textTransform: "capitalize",
  },

  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginBottom: Spacing.md,
  },

  muscleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  muscleChip: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  muscleChipText: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    textTransform: "capitalize",
  },

  stepRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: `${Colors.primary}20`,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  stepNumberText: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes.xs,
    color: Colors.primary,
  },
  stepText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
    flex: 1,
  },
});
