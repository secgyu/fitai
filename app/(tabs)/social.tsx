import { useAlert } from "@/components/CustomAlert";
import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type FeedTab = "foryou" | "following" | "challenges";

interface MockPost {
  id: string;
  username: string;
  timeAgo: string;
  isPro?: boolean;
  hasImage?: boolean;
  workoutTitle?: string;
  workoutBadges?: string[];
  workoutStats?: { duration: string; volume: string; sets: string };
  exercises?: { name: string; detail: string }[];
  caption: string;
  likes: number;
  comments: number;
  aiAnalysis?: string;
}

const MOCK_POSTS: MockPost[] = [
  {
    id: "1",
    username: "jake_lifts",
    timeAgo: "2h ago",
    workoutTitle: "Chest & Triceps Day",
    workoutBadges: ["PR"],
    workoutStats: { duration: "58 min", volume: "3,240 kg", sets: "18 sets" },
    exercises: [
      { name: "Barbell Bench Press", detail: "100kg x 8" },
      { name: "Incline DB Flyes", detail: "24kg x 12" },
      { name: "Cable Tricep Pushdowns", detail: "45kg x 15" },
    ],
    caption: "Hit a new bench PR today! Feeling unstoppable",
    likes: 24,
    comments: 8,
  },
  {
    id: "2",
    username: "sarah_fit_ai",
    timeAgo: "5h ago",
    hasImage: true,
    caption: "Leg day never skipped — Week 3 done",
    likes: 142,
    comments: 19,
    aiAnalysis: "Form looks consistent with last week. Depth achieved: 95%",
  },
  {
    id: "3",
    username: "mike_strong",
    timeAgo: "8h ago",
    workoutTitle: "Full Body Burnout",
    workoutStats: { duration: "45 min", volume: "2,100 kg", sets: "24 sets" },
    exercises: [
      { name: "Deadlift", detail: "120kg x 5" },
      { name: "Pull-ups", detail: "BW x 12" },
      { name: "Squats", detail: "80kg x 10" },
    ],
    caption: "Monday motivation! Started the week strong",
    likes: 67,
    comments: 5,
  },
];

export default function SocialScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<FeedTab>("foryou");
  const { showAlert } = useAlert();
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Set<string>>(new Set());
  const [followedUsers, setFollowedUsers] = useState<Set<string>>(new Set());

  const toggleLike = (id: string) => {
    setLikedPosts((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedPosts((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleFollow = (username: string) => {
    setFollowedUsers((prev) => {
      const next = new Set(prev);
      if (next.has(username)) next.delete(username);
      else next.add(username);
      return next;
    });
  };

  const showPostMenu = (post: MockPost) => {
    showAlert(post.username, undefined, [
      { text: "Report", style: "destructive" },
      { text: "Copy Link", onPress: () => Share.share({ message: `${post.username}: ${post.caption}` }) },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const renderPost = (post: MockPost) => {
    const liked = likedPosts.has(post.id);
    return (
      <View key={post.id} style={styles.postCard}>
        <View style={styles.postAuthor}>
          <View style={styles.authorLeft}>
            <View style={styles.authorAvatar}>
              <Ionicons name="person" size={18} color={Colors.textMuted} />
            </View>
            <View>
              <Text style={styles.authorName}>{post.username}</Text>
              <Text style={styles.authorTime}>{post.timeAgo}</Text>
            </View>
          </View>
          <View style={styles.authorActions}>
            {followedUsers.has(post.username) ? (
              <TouchableOpacity
                style={styles.followingBtn}
                onPress={() =>
                  showAlert("Unfollow", `Unfollow ${post.username}?`, [
                    { text: "Cancel", style: "cancel" },
                    { text: "Unfollow", style: "destructive", onPress: () => toggleFollow(post.username) },
                  ])
                }
              >
                <Text style={styles.followingBtnText}>FOLLOWING</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.followBtn} onPress={() => toggleFollow(post.username)}>
                <Text style={styles.followBtnText}>FOLLOW</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity hitSlop={10} onPress={() => showPostMenu(post)}>
              <Ionicons name="ellipsis-horizontal" size={20} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        {post.workoutTitle && (
          <TouchableOpacity
            style={styles.workoutCard}
            activeOpacity={0.8}
            onPress={() => router.push({ pathname: "/social/post-detail", params: { postId: post.id } })}
          >
            <View style={styles.workoutHeader}>
              <Text style={styles.workoutTitle}>{post.workoutTitle}</Text>
              {post.workoutBadges && (
                <View style={styles.badgeRow}>
                  <View style={styles.badge}>
                    <Ionicons name="trophy" size={12} color={Colors.primary} />
                  </View>
                  {post.workoutBadges.map((b, i) => (
                    <View key={i} style={styles.badge}>
                      <Text style={styles.badgeText}>{b}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
            {post.workoutStats && (
              <View style={styles.workoutStatsRow}>
                <View style={styles.workoutStatItem}>
                  <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
                  <Text style={styles.workoutStat}>{post.workoutStats.duration}</Text>
                </View>
                <View style={styles.workoutStatItem}>
                  <Ionicons name="barbell-outline" size={14} color={Colors.textSecondary} />
                  <Text style={styles.workoutStat}>{post.workoutStats.volume}</Text>
                </View>
                <View style={styles.workoutStatItem}>
                  <Ionicons name="list-outline" size={14} color={Colors.textSecondary} />
                  <Text style={styles.workoutStat}>{post.workoutStats.sets}</Text>
                </View>
              </View>
            )}
            {post.exercises &&
              post.exercises.map((ex, i) => (
                <View key={i} style={styles.exerciseRow}>
                  <Text style={styles.exerciseName}>{ex.name}</Text>
                  <Text style={styles.exerciseDetail}>{ex.detail}</Text>
                </View>
              ))}
          </TouchableOpacity>
        )}

        {post.hasImage && (
          <TouchableOpacity
            style={styles.imageContainer}
            activeOpacity={0.9}
            onPress={() => router.push({ pathname: "/social/post-detail", params: { postId: post.id } })}
          >
            <View style={styles.imagePlaceholder}>
              <Ionicons name="image-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.imagePlaceholderText}>Workout Photo</Text>
            </View>
            {post.aiAnalysis && (
              <View style={styles.aiAnalysisOverlay}>
                <Text style={styles.aiAnalysisLabel}>AI ANALYSIS</Text>
                <Text style={styles.aiAnalysisText}>{post.aiAnalysis}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}

        <Text style={styles.caption}>{post.caption}</Text>

        <View style={styles.actionsRow}>
          <View style={styles.actionsLeft}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => toggleLike(post.id)}>
              <Ionicons
                name={liked ? "heart" : "heart-outline"}
                size={22}
                color={liked ? Colors.error : Colors.textSecondary}
              />
              <Text style={styles.actionCount}>{post.likes + (liked ? 1 : 0)}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => router.push({ pathname: "/social/post-detail", params: { postId: post.id } })}
            >
              <Ionicons name="chatbubble-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.actionCount}>{post.comments}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => Share.share({ message: `${post.username}: ${post.caption}` })}
            >
              <Ionicons name="share-social-outline" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity hitSlop={10} onPress={() => toggleBookmark(post.id)}>
            <Ionicons
              name={bookmarkedPosts.has(post.id) ? "bookmark" : "bookmark-outline"}
              size={20}
              color={bookmarkedPosts.has(post.id) ? Colors.primary : Colors.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            hitSlop={10}
            onPress={() =>
              showAlert("Menu", undefined, [
                { text: "My Profile", onPress: () => router.push("/(tabs)/profile") },
                { text: "Settings", onPress: () => router.push("/profile/settings") },
                { text: "AI Chat", onPress: () => router.push("/social/ai-chat") },
                { text: "Cancel", style: "cancel" },
              ])
            }
          >
            <Ionicons name="menu" size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Community</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity hitSlop={10} onPress={() => router.push("/(tabs)/explore")}>
            <Ionicons name="search-outline" size={22} color={Colors.text} />
          </TouchableOpacity>
          <TouchableOpacity hitSlop={10} onPress={() => router.push("/social/create-routine")}>
            <Ionicons name="create-outline" size={22} color={Colors.text} />
          </TouchableOpacity>
          <TouchableOpacity hitSlop={10} onPress={() => router.push("/social/notifications")}>
            <Ionicons name="notifications-outline" size={22} color={Colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.tabRow}>
        {(
          [
            ["foryou", "For You"],
            ["following", "Following"],
            ["challenges", "Challenges"],
          ] as [FeedTab, string][]
        ).map(([key, label]) => (
          <TouchableOpacity
            key={key}
            style={[styles.tabChip, activeTab === key && styles.tabChipActive]}
            onPress={() => setActiveTab(key)}
          >
            <Text style={[styles.tabText, activeTab === key && styles.tabTextActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {MOCK_POSTS.map(renderPost)}
      </ScrollView>

      <TouchableOpacity
        style={[styles.aiFab, { bottom: insets.bottom + 88 }]}
        activeOpacity={0.8}
        onPress={() => router.push("/social/ai-chat")}
      >
        <Ionicons name="sparkles" size={16} color={Colors.background} />
        <Text style={styles.aiFabText}>AI Chat</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 20 }]}
        activeOpacity={0.8}
        onPress={() => router.push("/social/create-routine")}
      >
        <Ionicons name="add" size={28} color={Colors.background} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
  headerTitle: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.xl, color: Colors.text, fontStyle: "italic" },
  headerRight: { flexDirection: "row", gap: Spacing.lg },

  tabRow: { flexDirection: "row", gap: Spacing.sm, paddingHorizontal: Spacing.xl, marginBottom: Spacing.md },
  tabChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.textSecondary },
  tabTextActive: { color: Colors.background },

  scrollContent: { paddingHorizontal: Spacing.xl, paddingBottom: 100 },

  postCard: { marginBottom: Spacing.xl },
  postAuthor: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.md },
  authorLeft: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  authorName: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.text },
  authorTime: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textMuted },
  authorActions: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  followBtn: {
    borderWidth: 1,
    borderColor: Colors.text,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  followBtnText: { fontFamily: Fonts.body.bold, fontSize: FontSizes.xs, color: Colors.text },
  followingBtn: {
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}15`,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  followingBtnText: { fontFamily: Fonts.body.bold, fontSize: FontSizes.xs, color: Colors.primary },

  workoutCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
    marginBottom: Spacing.sm,
  },
  workoutHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  workoutTitle: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.lg, color: Colors.text },
  badgeRow: { flexDirection: "row", gap: 4 },
  badge: {
    backgroundColor: `${Colors.primary}20`,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  badgeText: { fontFamily: Fonts.body.bold, fontSize: 10, color: Colors.primary },
  workoutStatsRow: { flexDirection: "row", gap: Spacing.md, marginBottom: Spacing.sm },
  workoutStatItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  workoutStat: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textSecondary },
  exerciseRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  exerciseName: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textSecondary },
  exerciseDetail: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.text },

  imageContainer: { borderRadius: BorderRadius.lg, overflow: "hidden", marginBottom: Spacing.sm },
  imagePlaceholder: {
    height: 200,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm,
  },
  imagePlaceholderText: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textMuted },
  aiAnalysisOverlay: {
    backgroundColor: `${Colors.primary}20`,
    padding: Spacing.md,
    borderBottomLeftRadius: BorderRadius.lg,
    borderBottomRightRadius: BorderRadius.lg,
  },
  aiAnalysisLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: 10,
    color: Colors.primary,
    letterSpacing: 1,
    marginBottom: 4,
  },
  aiAnalysisText: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textSecondary },

  caption: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.text,
    lineHeight: 22,
    marginBottom: Spacing.md,
  },

  actionsRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  actionsLeft: { flexDirection: "row", gap: Spacing.lg },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  actionCount: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textSecondary },

  aiFab: {
    position: "absolute",
    right: Spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.primary,
    elevation: 4,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  aiFabText: { fontFamily: Fonts.body.bold, fontSize: FontSizes.xs, color: Colors.primary },

  fab: {
    position: "absolute",
    right: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});
