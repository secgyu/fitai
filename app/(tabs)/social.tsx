import { useAlert } from "@/components/CustomAlert";
import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { createNotification } from "@/lib/notifications";
import { Post } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type FeedTab = "foryou" | "following" | "challenges";

function timeAgo(date: Date): string {
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function SocialScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<FeedTab>("foryou");
  const { showAlert } = useAlert();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  const uid = auth.currentUser?.uid;

  const loadFollowing = useCallback(async () => {
    if (!uid) return;
    try {
      const q = query(collection(db, "follows"), where("followerId", "==", uid));
      const snap = await getDocs(q);
      setFollowingIds(new Set(snap.docs.map((d) => d.data().followingId)));
    } catch (err) {
      console.error("Failed to load following:", err);
    }
  }, [uid]);

  const loadPosts = useCallback(async () => {
    try {
      const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Post);
      setPosts(data);
    } catch (err) {
      console.error("Failed to load posts:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!uid) return;
    const q = query(collection(db, "notifications"), where("userId", "==", uid));
    const unsubscribe = onSnapshot(q, (snap) => {
      setUnreadNotifCount(snap.docs.filter((d) => d.data().read === false).length);
    });
    return () => unsubscribe();
  }, [uid]);

  useFocusEffect(
    useCallback(() => {
      loadPosts();
      loadFollowing();
    }, [loadPosts, loadFollowing]),
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadPosts();
    loadFollowing();
  };

  const toggleFollow = async (targetUserId: string) => {
    if (!uid || uid === targetUserId) return;
    const isFollowing = followingIds.has(targetUserId);

    setFollowingIds((prev) => {
      const next = new Set(prev);
      if (isFollowing) next.delete(targetUserId);
      else next.add(targetUserId);
      return next;
    });

    try {
      if (isFollowing) {
        const q = query(
          collection(db, "follows"),
          where("followerId", "==", uid),
          where("followingId", "==", targetUserId),
        );
        const snap = await getDocs(q);
        for (const d of snap.docs) await deleteDoc(doc(db, "follows", d.id));
      } else {
        await addDoc(collection(db, "follows"), {
          followerId: uid,
          followingId: targetUserId,
          createdAt: new Date(),
        });
        const senderName = auth.currentUser?.displayName || "Someone";
        createNotification({
          recipientId: targetUserId,
          senderId: uid,
          senderName,
          type: "follow",
          title: `${senderName} started following you`,
          relatedId: uid,
        });
      }
    } catch (err) {
      console.error("Failed to toggle follow:", err);
    }
  };

  const toggleLike = async (postId: string) => {
    if (!uid || !postId) return;
    const postRef = doc(db, "posts", postId);
    const post = posts.find((p) => p.id === postId);
    const isLiked = post?.likes?.includes(uid);

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, likes: isLiked ? p.likes.filter((id) => id !== uid) : [...(p.likes || []), uid] } : p,
      ),
    );

    try {
      await updateDoc(postRef, { likes: isLiked ? arrayRemove(uid) : arrayUnion(uid) });
      if (!isLiked && post && post.authorId !== uid) {
        const senderName = auth.currentUser?.displayName || "Someone";
        createNotification({
          recipientId: post.authorId,
          senderId: uid,
          senderName,
          type: "like",
          title: `${senderName} liked your post`,
          body: post.workoutTitle || post.caption?.substring(0, 50),
          relatedId: postId,
        });
      }
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  };

  const toggleBookmark = async (postId: string) => {
    if (!uid || !postId) return;
    const postRef = doc(db, "posts", postId);
    const post = posts.find((p) => p.id === postId);
    const isBookmarked = post?.bookmarks?.includes(uid);

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, bookmarks: isBookmarked ? p.bookmarks.filter((id) => id !== uid) : [...(p.bookmarks || []), uid] }
          : p,
      ),
    );

    try {
      await updateDoc(postRef, { bookmarks: isBookmarked ? arrayRemove(uid) : arrayUnion(uid) });
    } catch (err) {
      console.error("Failed to toggle bookmark:", err);
    }
  };

  const handleReport = (post: Post) => {
    showAlert("Report Post", "Why are you reporting this post?", [
      { text: "Spam", onPress: () => submitReport(post, "spam") },
      { text: "Harassment", onPress: () => submitReport(post, "harassment") },
      { text: "Inappropriate", onPress: () => submitReport(post, "inappropriate") },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const submitReport = async (post: Post, reason: string) => {
    if (!uid) return;
    try {
      await addDoc(collection(db, "reports"), {
        postId: post.id,
        reporterId: uid,
        authorId: post.authorId,
        reason,
        createdAt: new Date(),
      });
      showAlert("Reported", "Thank you. We'll review this post.");
    } catch (err) {
      console.error("Failed to report:", err);
    }
  };

  const showPostMenu = (post: Post) => {
    showAlert(post.authorUsername, undefined, [
      { text: "Report", style: "destructive", onPress: () => handleReport(post) },
      { text: "Copy Link", onPress: () => Share.share({ message: `${post.authorName}: ${post.caption}` }) },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const filteredPosts =
    activeTab === "following" ? posts.filter((p) => followingIds.has(p.authorId) || p.authorId === uid) : posts;

  const renderPost = (post: Post) => {
    const liked = post.likes?.includes(uid || "");
    const bookmarked = post.bookmarks?.includes(uid || "");
    const createdDate = post.createdAt?.toDate?.() ?? new Date();
    const isOwnPost = post.authorId === uid;

    return (
      <View key={post.id} style={styles.postCard}>
        <View style={styles.postAuthor}>
          <TouchableOpacity
            style={styles.authorLeft}
            activeOpacity={0.7}
            onPress={() => {
              if (isOwnPost) router.push("/(tabs)/profile");
              else router.push({ pathname: "/profile/user", params: { userId: post.authorId } });
            }}
          >
            <View style={styles.authorAvatar}>
              {post.authorPhotoURL ? (
                <Image source={{ uri: post.authorPhotoURL }} style={styles.authorAvatarImg} />
              ) : (
                <Ionicons name="person" size={18} color={Colors.textMuted} />
              )}
            </View>
            <View>
              <Text style={styles.authorName}>{post.authorName}</Text>
              <Text style={styles.authorTime}>{timeAgo(createdDate)}</Text>
            </View>
          </TouchableOpacity>
          <View style={styles.authorActions}>
            {!isOwnPost && followingIds.has(post.authorId) ? (
              <TouchableOpacity
                style={styles.followingBtn}
                onPress={() =>
                  showAlert("Unfollow", `Unfollow ${post.authorName}?`, [
                    { text: "Cancel", style: "cancel" },
                    { text: "Unfollow", style: "destructive", onPress: () => toggleFollow(post.authorId) },
                  ])
                }
              >
                <Text style={styles.followingBtnText}>FOLLOWING</Text>
              </TouchableOpacity>
            ) : !isOwnPost ? (
              <TouchableOpacity style={styles.followBtn} onPress={() => toggleFollow(post.authorId)}>
                <Text style={styles.followBtnText}>FOLLOW</Text>
              </TouchableOpacity>
            ) : null}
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
              {post.badges && post.badges.length > 0 && (
                <View style={styles.badgeRow}>
                  <View style={styles.badge}>
                    <Ionicons name="trophy" size={12} color={Colors.primary} />
                  </View>
                  {post.badges.map((b, i) => (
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
            {post.exercises?.map((ex, i) => (
              <View key={i} style={styles.exerciseRow}>
                <Text style={styles.exerciseName}>{ex.name}</Text>
                <Text style={styles.exerciseDetail}>{ex.detail}</Text>
              </View>
            ))}
          </TouchableOpacity>
        )}

        <Text style={styles.caption}>{post.caption}</Text>
        {post.hashtags ? <Text style={styles.hashtags}>{post.hashtags}</Text> : null}

        <View style={styles.actionsRow}>
          <View style={styles.actionsLeft}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => toggleLike(post.id!)}>
              <Ionicons
                name={liked ? "heart" : "heart-outline"}
                size={22}
                color={liked ? Colors.error : Colors.textSecondary}
              />
              <Text style={styles.actionCount}>{post.likes?.length || 0}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => router.push({ pathname: "/social/post-detail", params: { postId: post.id } })}
            >
              <Ionicons name="chatbubble-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.actionCount}>{post.commentCount || 0}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => Share.share({ message: `${post.authorName}: ${post.caption}` })}
            >
              <Ionicons name="share-social-outline" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity hitSlop={10} onPress={() => toggleBookmark(post.id!)}>
            <Ionicons
              name={bookmarked ? "bookmark" : "bookmark-outline"}
              size={20}
              color={bookmarked ? Colors.primary : Colors.textSecondary}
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
          <TouchableOpacity hitSlop={10} onPress={() => router.push("/social/search")}>
            <Ionicons name="search-outline" size={22} color={Colors.text} />
          </TouchableOpacity>
          <TouchableOpacity hitSlop={10} onPress={() => router.push("/social/create-routine")}>
            <Ionicons name="barbell-outline" size={22} color={Colors.text} />
          </TouchableOpacity>
          <TouchableOpacity hitSlop={10} onPress={() => router.push("/social/notifications")} style={styles.notifBtn}>
            <Ionicons name="notifications-outline" size={22} color={Colors.text} />
            {unreadNotifCount > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>{unreadNotifCount > 9 ? "9+" : unreadNotifCount}</Text>
              </View>
            )}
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

      {activeTab === "challenges" ? (
        <ScrollView contentContainerStyle={styles.challengesContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.challengesHeader}>
            <Ionicons name="trophy-outline" size={48} color={Colors.primary} />
            <Text style={styles.challengesTitle}>Fitness Challenges</Text>
            <Text style={styles.challengesSubtitle}>Compete with friends and earn badges!</Text>
          </View>
          {[
            { icon: "flame", title: "7-Day Streak", desc: "Work out 7 days in a row", progress: "3 / 7 days", pct: 43 },
            {
              icon: "barbell",
              title: "Volume King",
              desc: "Lift 10,000 kg total this week",
              progress: "6,240 / 10,000 kg",
              pct: 62,
            },
            {
              icon: "people",
              title: "Social Butterfly",
              desc: "Get 5 followers this month",
              progress: "2 / 5 followers",
              pct: 40,
            },
            {
              icon: "calendar",
              title: "Monthly Warrior",
              desc: "Complete 20 workouts this month",
              progress: "8 / 20 sessions",
              pct: 40,
            },
          ].map((c, i) => (
            <View key={i} style={styles.challengeCard}>
              <View style={styles.challengeIcon}>
                <Ionicons name={c.icon as any} size={22} color={Colors.primary} />
              </View>
              <View style={styles.challengeInfo}>
                <Text style={styles.challengeName}>{c.title}</Text>
                <Text style={styles.challengeDesc}>{c.desc}</Text>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${c.pct}%` }]} />
                </View>
                <Text style={styles.challengeProgress}>{c.progress}</Text>
              </View>
            </View>
          ))}
          <Text style={styles.comingSoonBadge}>More challenges coming soon!</Text>
        </ScrollView>
      ) : loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredPosts}
          keyExtractor={(item) => item.id!}
          renderItem={({ item }) => renderPost(item)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
              progressBackgroundColor={Colors.surface}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="newspaper-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyText}>
                {activeTab === "following" ? "No posts from people you follow" : "No posts yet"}
              </Text>
              <Text style={styles.emptySubtext}>
                {activeTab === "following" ? "Follow users to see their posts here!" : "Write your first post!"}
              </Text>
            </View>
          }
        />
      )}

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
        onPress={() => router.push("/social/create-post")}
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
  headerRight: { flexDirection: "row", gap: Spacing.lg, alignItems: "center" },
  notifBtn: { position: "relative" },
  notifBadge: {
    position: "absolute",
    top: -6,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.error,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  notifBadgeText: { fontFamily: Fonts.body.bold, fontSize: FontSizes.micro, color: Colors.white },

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

  challengesContainer: { paddingHorizontal: Spacing.xl, paddingBottom: 120 },
  challengesHeader: { alignItems: "center", paddingVertical: Spacing.xl, gap: Spacing.sm },
  challengesTitle: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.xl, color: Colors.text },
  challengesSubtitle: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textMuted },
  challengeCard: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  challengeIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: `${Colors.primary}15`,
    justifyContent: "center",
    alignItems: "center",
  },
  challengeInfo: { flex: 1 },
  challengeName: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.md, color: Colors.text, marginBottom: 2 },
  challengeDesc: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },
  progressBar: { height: 6, backgroundColor: Colors.border, borderRadius: 3, marginBottom: 4 },
  progressFill: { height: 6, backgroundColor: Colors.primary, borderRadius: 3 },
  challengeProgress: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textSecondary },
  comingSoonBadge: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    textAlign: "center",
    marginTop: Spacing.lg,
  },

  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollContent: { paddingHorizontal: Spacing.xl, paddingBottom: 100 },
  emptyState: { alignItems: "center", paddingTop: 80, gap: Spacing.sm },
  emptyText: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.textSecondary },
  emptySubtext: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textMuted },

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
    overflow: "hidden",
  },
  authorAvatarImg: { width: 40, height: 40, borderRadius: 20 },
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
  workoutTitle: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.lg, color: Colors.text, flex: 1 },
  badgeRow: { flexDirection: "row", gap: 4 },
  badge: {
    backgroundColor: `${Colors.primary}20`,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  badgeText: { fontFamily: Fonts.body.bold, fontSize: FontSizes.xxs, color: Colors.primary },
  workoutStatsRow: { flexDirection: "row", gap: Spacing.md, marginBottom: Spacing.sm },
  workoutStatItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  workoutStat: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textSecondary },
  exerciseRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  exerciseName: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textSecondary },
  exerciseDetail: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.text },

  caption: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.text,
    lineHeight: 22,
    marginBottom: 4,
  },
  hashtags: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.primary,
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
