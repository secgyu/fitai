import { useAlert } from "@/components/CustomAlert";
import EmptyState from "@/components/EmptyState";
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
  RefreshControl,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ChallengesTab from "./_components/ChallengesTab";
import PostCard from "./_components/PostCard";

type FeedTab = "foryou" | "following" | "challenges";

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
        <ChallengesTab />
      ) : loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredPosts}
          keyExtractor={(item) => item.id!}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              uid={uid}
              followingIds={followingIds}
              onToggleLike={toggleLike}
              onToggleBookmark={toggleBookmark}
              onToggleFollow={toggleFollow}
              onShowMenu={showPostMenu}
              showAlert={showAlert}
            />
          )}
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
            <EmptyState
              icon="newspaper-outline"
              title={activeTab === "following" ? "No posts from people you follow" : "No posts yet"}
              subtitle={activeTab === "following" ? "Follow users to see their posts here!" : "Write your first post!"}
            />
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

  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollContent: { paddingHorizontal: Spacing.xl, paddingBottom: 100 },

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
