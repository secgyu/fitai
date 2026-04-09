import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { db } from "@/lib/firebase";
import { Post } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function timeAgo(date: Date): string {
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [searchText, setSearchText] = useState("");
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        setAllPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Post));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const keyword = searchText.trim().toLowerCase();
  const filtered = keyword
    ? allPosts.filter(
        (p) =>
          p.caption?.toLowerCase().includes(keyword) ||
          p.workoutTitle?.toLowerCase().includes(keyword) ||
          p.authorName?.toLowerCase().includes(keyword) ||
          p.authorUsername?.toLowerCase().includes(keyword) ||
          p.hashtags?.toLowerCase().includes(keyword) ||
          p.exercises?.some((e) => e.name.toLowerCase().includes(keyword)),
      )
    : allPosts;

  const renderItem = ({ item }: { item: Post }) => {
    const date = item.createdAt?.toDate?.() ?? new Date();
    return (
      <TouchableOpacity
        style={styles.resultCard}
        activeOpacity={0.7}
        onPress={() => router.push({ pathname: "/social/post-detail", params: { postId: item.id } })}
      >
        <View style={styles.resultHeader}>
          <View style={styles.resultAvatar}>
            <Ionicons name="person" size={14} color={Colors.textMuted} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.resultAuthor}>{item.authorName}</Text>
            <Text style={styles.resultTime}>{timeAgo(date)}</Text>
          </View>
          <View style={styles.resultStats}>
            <Ionicons name="heart" size={12} color={Colors.error} />
            <Text style={styles.resultStatText}>{item.likes?.length || 0}</Text>
            <Ionicons name="chatbubble" size={12} color={Colors.textMuted} />
            <Text style={styles.resultStatText}>{item.commentCount || 0}</Text>
          </View>
        </View>
        {item.workoutTitle && <Text style={styles.resultTitle}>{item.workoutTitle}</Text>}
        <Text style={styles.resultCaption} numberOfLines={2}>
          {item.caption}
        </Text>
        {item.hashtags ? (
          <Text style={styles.resultHashtags} numberOfLines={1}>
            {item.hashtags}
          </Text>
        ) : null}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search posts, users, exercises..."
            placeholderTextColor={Colors.textMuted}
            value={searchText}
            onChangeText={setSearchText}
            autoFocus
            returnKeyType="search"
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText("")}>
              <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id!}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <Text style={styles.resultCount}>
              {keyword ? `${filtered.length} results for "${searchText}"` : `${filtered.length} posts`}
            </Text>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="search-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No results found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  header: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, marginBottom: Spacing.lg },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  listContent: { paddingBottom: Spacing["3xl"] },
  resultCount: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  resultCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  resultHeader: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, marginBottom: Spacing.sm },
  resultAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
  },
  resultAuthor: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.text },
  resultTime: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textMuted },
  resultStats: { flexDirection: "row", alignItems: "center", gap: 4 },
  resultStatText: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textMuted },
  resultTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text,
    marginBottom: 4,
  },
  resultCaption: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  resultHashtags: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.xs,
    color: Colors.primary,
    marginTop: 4,
  },
  emptyState: { alignItems: "center", paddingTop: 60, gap: Spacing.sm },
  emptyText: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.textSecondary },
});
