import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { ExerciseDBItem, getExerciseImageUrl, getExercisesByBodyPart, searchExerciseByName } from "@/lib/exercisedb";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BODY_PARTS = [
  { key: "all", label: "All", icon: "body-outline" },
  { key: "chest", label: "Chest", icon: "fitness-outline" },
  { key: "back", label: "Back", icon: "arrow-back-circle-outline" },
  { key: "shoulders", label: "Shoulders", icon: "chevron-up-circle-outline" },
  { key: "upper arms", label: "Arms", icon: "barbell-outline" },
  { key: "lower arms", label: "Forearms", icon: "hand-left-outline" },
  { key: "upper legs", label: "Legs", icon: "walk-outline" },
  { key: "lower legs", label: "Calves", icon: "footsteps-outline" },
  { key: "waist", label: "Core", icon: "ellipse-outline" },
  { key: "cardio", label: "Cardio", icon: "heart-outline" },
] as const;

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedPart, setSelectedPart] = useState("all");
  const [exercises, setExercises] = useState<ExerciseDBItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const results = await searchExerciseByName(query.trim());
      setExercises(results);
    } catch {
      setExercises([]);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const handleBodyPartSelect = useCallback(async (part: string) => {
    setSelectedPart(part);
    setQuery("");
    if (part === "all") {
      setExercises([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    setSearched(true);
    try {
      const results = await getExercisesByBodyPart(part);
      setExercises(results);
    } catch {
      setExercises([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: ExerciseDBItem }) => (
      <TouchableOpacity
        style={styles.exerciseCard}
        activeOpacity={0.7}
        onPress={() =>
          router.push({
            pathname: "/workout/exercise-detail",
            params: { exercise: JSON.stringify(item) },
          })
        }
      >
        <View style={styles.imageWrapper}>
          <Image source={{ uri: getExerciseImageUrl(item.id) }} style={[styles.exerciseImage, { mixBlendMode: "multiply" } as any]} resizeMode="contain" />
        </View>
        <View style={styles.exerciseInfo}>
          <Text style={styles.exerciseName} numberOfLines={2}>
            {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
          </Text>
          <View style={styles.tagRow}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{item.bodyPart}</Text>
            </View>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{item.equipment}</Text>
            </View>
          </View>
          <Text style={styles.targetText}>Target: {item.target}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
      </TouchableOpacity>
    ),
    [router],
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.md }]}>
      <Text style={styles.title}>Explore</Text>
      <Text style={styles.subtitle}>Browse exercises by muscle group</Text>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search exercises..."
          placeholderTextColor={Colors.textMuted}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              setQuery("");
              setExercises([]);
              setSearched(false);
            }}
          >
            <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={BODY_PARTS}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.filterList}
        style={styles.filterContainer}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.filterChip, selectedPart === item.key && styles.filterChipActive]}
            onPress={() => handleBodyPartSelect(item.key)}
          >
            <Ionicons
              name={item.icon as any}
              size={14}
              color={selectedPart === item.key ? Colors.background : Colors.textSecondary}
            />
            <Text style={[styles.filterText, selectedPart === item.key && styles.filterTextActive]}>{item.label}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Results */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading exercises...</Text>
        </View>
      ) : !searched ? (
        <View style={styles.centered}>
          <Ionicons name="barbell-outline" size={64} color={Colors.border} />
          <Text style={styles.emptyTitle}>Exercise Library</Text>
          <Text style={styles.emptyText}>Search or select a body part to browse exercises</Text>
        </View>
      ) : exercises.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="search-outline" size={48} color={Colors.textMuted} />
          <Text style={styles.emptyText}>No exercises found</Text>
        </View>
      ) : (
        <FlatList
          data={exercises}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.xl,
  },
  title: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["3xl"],
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },

  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.md,
    color: Colors.text,
    height: "100%",
  },

  filterContainer: {
    flexGrow: 0,
    marginBottom: Spacing.md,
  },
  filterList: {
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.background,
  },

  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm,
  },
  loadingText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
  emptyTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.xl,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
  emptyText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    textAlign: "center",
  },

  listContent: {
    paddingBottom: Spacing["3xl"],
  },
  exerciseCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  imageWrapper: {
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
    backgroundColor: "#808080",
  },
  exerciseImage: {
    width: 72,
    height: 72,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.sm,
    color: Colors.text,
    textTransform: "capitalize",
    marginBottom: 4,
  },
  tagRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 4,
  },
  tag: {
    backgroundColor: `${Colors.primary}15`,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  tagText: {
    fontFamily: Fonts.body.medium,
    fontSize: 10,
    color: Colors.primary,
    textTransform: "capitalize",
  },
  targetText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    textTransform: "capitalize",
  },
});
