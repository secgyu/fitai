import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { useBookmarks } from "@/lib/bookmarks";
import {
  ExerciseDBItem,
  getAllExercises,
  getExerciseImageUrl,
  getExercisesByBodyPart,
  getExercisesByEquipment,
  searchExerciseByName,
} from "@/lib/exercisedb";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BODY_PARTS = [
  { key: "all", label: "All" },
  { key: "chest", label: "Chest" },
  { key: "back", label: "Back" },
  { key: "shoulders", label: "Shoulders" },
  { key: "upper arms", label: "Arms" },
  { key: "upper legs", label: "Legs" },
  { key: "waist", label: "Core" },
  { key: "lower legs", label: "Calves" },
  { key: "cardio", label: "Cardio" },
] as const;

const EQUIPMENT = [
  { key: "all", label: "All" },
  { key: "barbell", label: "Barbell" },
  { key: "dumbbell", label: "Dumbbell" },
  { key: "cable", label: "Cable" },
  { key: "body weight", label: "Bodyweight" },
  { key: "leverage machine", label: "Machine" },
  { key: "band", label: "Band" },
] as const;

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedPart, setSelectedPart] = useState("all");
  const [selectedEquip, setSelectedEquip] = useState("all");
  const [exercises, setExercises] = useState<ExerciseDBItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searched, setSearched] = useState(true);
  const { isBookmarked, toggleBookmark } = useBookmarks();

  useEffect(() => {
    (async () => {
      try {
        const results = await getAllExercises();
        setExercises(results);
      } catch {
        setExercises([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    setSelectedPart("all");
    setSelectedEquip("all");
    try {
      const results = await searchExerciseByName(query.trim());
      setExercises(results);
    } catch {
      setExercises([]);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const handleFilter = useCallback(async (part: string, equip: string) => {
    setQuery("");
    setLoading(true);
    setSearched(true);
    try {
      let results: ExerciseDBItem[];
      if (part === "all" && equip === "all") {
        results = await getAllExercises();
      } else if (part !== "all") {
        results = await getExercisesByBodyPart(part);
        if (equip !== "all") {
          results = results.filter((e) => e.equipment.toLowerCase() === equip.toLowerCase());
        }
      } else {
        results = await getExercisesByEquipment(equip);
      }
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
          router.push({ pathname: "/workout/exercise-detail", params: { exercise: JSON.stringify(item) } })
        }
      >
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: getExerciseImageUrl(item.id) }}
            style={[styles.exerciseImage, { mixBlendMode: "multiply" } as any]}
            resizeMode="contain"
          />
        </View>
        <View style={styles.exerciseInfo}>
          <Text style={styles.exerciseName} numberOfLines={1}>
            {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
          </Text>
          <Text style={styles.exerciseMeta} numberOfLines={1}>
            {item.bodyPart} · {item.equipment}
          </Text>
          <Text style={styles.exerciseTarget} numberOfLines={1}>
            {[item.target, ...item.secondaryMuscles.slice(0, 2)].join(", ")}
          </Text>
        </View>
        <TouchableOpacity hitSlop={10} onPress={() => toggleBookmark(item.id)}>
          <Ionicons
            name={isBookmarked(item.id) ? "bookmark" : "bookmark-outline"}
            size={20}
            color={isBookmarked(item.id) ? Colors.primary : Colors.textMuted}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    ),
    [router, isBookmarked, toggleBookmark],
  );

  const listHeader = (
    <>
      <Text style={styles.title}>Exercise Library</Text>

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
            onPress={async () => {
              setQuery("");
              setSelectedPart("all");
              setSelectedEquip("all");
              setLoading(true);
              try {
                const results = await getAllExercises();
                setExercises(results);
              } catch {
                setExercises([]);
              } finally {
                setLoading(false);
              }
            }}
          >
            <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.filterLabel}>BODY FOCUS</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterList}
      >
        {BODY_PARTS.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[styles.filterChip, selectedPart === item.key && styles.filterChipActive]}
            onPress={() => {
              setSelectedPart(item.key);
              handleFilter(item.key, selectedEquip);
            }}
          >
            <Text style={[styles.filterText, selectedPart === item.key && styles.filterTextActive]}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.filterLabel}>EQUIPMENT</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterList}
      >
        {EQUIPMENT.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[styles.filterChip, selectedEquip === item.key && styles.filterChipActive]}
            onPress={() => {
              setSelectedEquip(item.key);
              handleFilter(selectedPart, item.key);
            }}
          >
            <Text style={[styles.filterText, selectedEquip === item.key && styles.filterTextActive]}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading exercises...</Text>
        </View>
      ) : !searched ? (
        <View style={styles.centered}>
          <Ionicons name="barbell-outline" size={64} color={Colors.border} />
          <Text style={styles.emptyTitle}>Exercise Library</Text>
          <Text style={styles.emptyText}>Search or select a filter to browse exercises</Text>
        </View>
      ) : exercises.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="search-outline" size={48} color={Colors.textMuted} />
          <Text style={styles.emptyText}>No exercises found</Text>
        </View>
      ) : (
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsTitle}>
            {selectedPart === "all" && selectedEquip === "all" ? "All Exercises" : "Results"}
          </Text>
          <Text style={styles.resultsCount}>{exercises.length} exercises</Text>
        </View>
      )}
    </>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.md }]}>
      <FlatList
        data={searched && !loading ? exercises : []}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  title: { fontFamily: Fonts.heading.bold, fontSize: FontSizes["2xl"], color: Colors.text, marginBottom: Spacing.md },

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
    marginBottom: Spacing.md,
  },
  searchInput: { flex: 1, fontFamily: Fonts.body.regular, fontSize: FontSizes.md, color: Colors.text, height: "100%" },

  filterLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginBottom: Spacing.sm,
  },
  filterScroll: { flexGrow: 0, marginBottom: Spacing.md },
  filterList: { gap: Spacing.sm },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.xs, color: Colors.textSecondary },
  filterTextActive: { color: Colors.background },

  resultsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  resultsTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.text },
  resultsCount: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textMuted },

  centered: { paddingVertical: Spacing["3xl"], justifyContent: "center", alignItems: "center", gap: Spacing.sm },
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
  emptyText: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textMuted, textAlign: "center" },

  listContent: { paddingBottom: Spacing["3xl"] },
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
  imageWrapper: { borderRadius: BorderRadius.sm, overflow: "hidden", backgroundColor: Colors.placeholder },
  exerciseImage: { width: 64, height: 64 },
  exerciseInfo: { flex: 1 },
  exerciseName: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.sm,
    color: Colors.text,
    textTransform: "capitalize",
    marginBottom: 2,
  },
  exerciseMeta: {
    fontFamily: Fonts.body.medium,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    textTransform: "capitalize",
    marginBottom: 2,
  },
  exerciseTarget: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.xs,
    color: Colors.primary,
    textTransform: "capitalize",
  },
});
