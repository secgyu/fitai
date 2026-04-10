import { useAlert } from "@/components/CustomAlert";
import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { createNotification } from "@/lib/notifications";
import { Post, PostComment } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function timeAgo(date: Date): string {
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function PostDetailScreen() {
  const router = useRouter();
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const insets = useSafeAreaInsets();
  const { showAlert } = useAlert();
  const uid = auth.currentUser?.uid;

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [replyTarget, setReplyTarget] = useState<{ commentId: string; username: string } | null>(null);
  const inputRef = useRef<TextInput>(null);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (!postId) return;
    (async () => {
      try {
        const postSnap = await getDoc(doc(db, "posts", postId));
        if (postSnap.exists()) {
          setPost({ id: postSnap.id, ...postSnap.data() } as Post);
        }

        const commentsQ = query(collection(db, "posts", postId, "comments"), orderBy("createdAt", "asc"));
        const commentsSnap = await getDocs(commentsQ);
        setComments(commentsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as PostComment));
      } catch (err) {
        console.error("Failed to load post:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [postId]);

  const togglePostLike = async () => {
    if (!uid || !post?.id) return;
    const isLiked = post.likes?.includes(uid);
    setPost((prev) =>
      prev ? { ...prev, likes: isLiked ? prev.likes.filter((id) => id !== uid) : [...(prev.likes || []), uid] } : prev,
    );
    try {
      await updateDoc(doc(db, "posts", post.id), { likes: isLiked ? arrayRemove(uid) : arrayUnion(uid) });
      if (!isLiked && post.authorId !== uid) {
        const senderName = auth.currentUser?.displayName || "Someone";
        createNotification({
          recipientId: post.authorId,
          senderId: uid,
          senderName,
          type: "like",
          title: `${senderName} liked your post`,
          body: post.workoutTitle || post.caption?.substring(0, 50),
          relatedId: post.id,
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleBookmark = async () => {
    if (!uid || !post?.id) return;
    const isBookmarked = post.bookmarks?.includes(uid);
    setPost((prev) =>
      prev
        ? {
            ...prev,
            bookmarks: isBookmarked ? prev.bookmarks.filter((id) => id !== uid) : [...(prev.bookmarks || []), uid],
          }
        : prev,
    );
    try {
      await updateDoc(doc(db, "posts", post.id), { bookmarks: isBookmarked ? arrayRemove(uid) : arrayUnion(uid) });
    } catch (err) {
      console.error(err);
    }
  };

  const toggleCommentLike = async (comment: PostComment) => {
    if (!uid || !comment.id || !postId) return;
    const isLiked = comment.likes?.includes(uid);
    setComments((prev) =>
      prev.map((c) =>
        c.id === comment.id
          ? { ...c, likes: isLiked ? c.likes.filter((id) => id !== uid) : [...(c.likes || []), uid] }
          : c,
      ),
    );
    try {
      await updateDoc(doc(db, "posts", postId, "comments", comment.id), {
        likes: isLiked ? arrayRemove(uid) : arrayUnion(uid),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim() || !uid || !postId) return;
    const user = auth.currentUser;

    const newComment: Omit<PostComment, "id"> = {
      postId,
      authorId: uid,
      authorName: user?.displayName || "You",
      text: commentText.trim(),
      likes: [],
      parentId: replyTarget?.commentId || null,
      createdAt: new Date(),
    };

    try {
      const docRef = await addDoc(collection(db, "posts", postId, "comments"), {
        ...newComment,
        createdAt: new Date(),
      });
      setComments((prev) => [...prev, { ...newComment, id: docRef.id }]);
      await updateDoc(doc(db, "posts", postId), { commentCount: increment(1) });
      setPost((prev) => (prev ? { ...prev, commentCount: (prev.commentCount || 0) + 1 } : prev));

      if (post && post.authorId !== uid) {
        const senderName = user?.displayName || "Someone";
        createNotification({
          recipientId: post.authorId,
          senderId: uid,
          senderName,
          type: "comment",
          title: `${senderName} commented on your post`,
          body: commentText.trim().substring(0, 60),
          relatedId: postId,
        });
      }
    } catch (err) {
      console.error("Failed to add comment:", err);
    }

    setCommentText("");
    setReplyTarget(null);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 200);
  };

  const handleReply = (commentId: string, username: string) => {
    setReplyTarget({ commentId, username });
    setCommentText(`@${username} `);
    inputRef.current?.focus();
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={[styles.container, styles.loadingContainer, { paddingTop: insets.top }]}>
        <Text style={styles.emptyText}>Post not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const liked = post.likes?.includes(uid || "");
  const bookmarked = post.bookmarks?.includes(uid || "");
  const createdDate = post.createdAt?.toDate?.() ?? new Date();

  const topLevelComments = comments.filter((c) => !c.parentId);
  const replies = comments.filter((c) => c.parentId);
  const totalComments = comments.length;

  const renderComment = (c: PostComment, isReply = false) => {
    const isLiked = c.likes?.includes(uid || "");
    const commentDate = c.createdAt?.toDate?.() ?? new Date();

    return (
      <View key={c.id} style={[styles.commentCard, isReply && styles.replyCard]}>
        <View style={styles.commentHeader}>
          <View style={[styles.commentAvatarSmall, isReply && styles.replyAvatar]}>
            <Ionicons name="person" size={isReply ? 10 : 14} color={Colors.textMuted} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.commentMeta}>
              <Text style={styles.commentUser}>{c.authorName}</Text>
              <Text style={styles.commentTime}>{timeAgo(commentDate)}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.commentLike} onPress={() => toggleCommentLike(c)}>
            <Ionicons
              name={isLiked ? "heart" : "heart-outline"}
              size={14}
              color={isLiked ? Colors.error : Colors.textMuted}
            />
            {(c.likes?.length || 0) > 0 && (
              <Text style={[styles.commentLikeCount, isLiked && { color: Colors.error }]}>{c.likes.length}</Text>
            )}
          </TouchableOpacity>
        </View>
        <Text style={[styles.commentText, isReply && styles.replyText]}>{c.text}</Text>
        {!isReply && (
          <TouchableOpacity onPress={() => handleReply(c.id!, c.authorName)}>
            <Text style={styles.replyBtn}>REPLY</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
            <Ionicons name="chevron-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Post</Text>
          <TouchableOpacity
            hitSlop={10}
            onPress={() =>
              showAlert("Options", undefined, [
                { text: "Report", style: "destructive" },
                { text: "Copy Link", onPress: () => Share.share({ message: "Check out this workout on FitAI!" }) },
                { text: "Cancel", style: "cancel" },
              ])
            }
          >
            <Ionicons name="ellipsis-horizontal" size={20} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>

        <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.authorRow}>
            <View style={styles.authorAvatar}>
              {post.authorPhotoURL ? (
                <Image source={{ uri: post.authorPhotoURL }} style={styles.authorAvatarImg} />
              ) : (
                <Ionicons name="person" size={20} color={Colors.textMuted} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.authorName}>{post.authorName}</Text>
              <Text style={styles.authorMeta}>
                {timeAgo(createdDate)} · {post.authorUsername}
              </Text>
            </View>
          </View>

          {post.workoutTitle && (
            <View style={styles.workoutCard}>
              <View style={styles.sessionLabelRow}>
                <Ionicons name="flash" size={14} color={Colors.primary} />
                <Text style={styles.sessionLabel}>WORKOUT SESSION</Text>
              </View>
              <Text style={styles.workoutTitle}>{post.workoutTitle}</Text>
              {post.workoutStats && (
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>DURATION</Text>
                    <Text style={styles.statValue}>{post.workoutStats.duration}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>VOLUME</Text>
                    <Text style={styles.statValue}>{post.workoutStats.volume}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>SETS</Text>
                    <Text style={styles.statValue}>{post.workoutStats.sets}</Text>
                  </View>
                </View>
              )}
              {post.exercises?.map((ex, i) => (
                <View key={i} style={styles.exerciseRow}>
                  <Text style={styles.exerciseName}>{ex.name}</Text>
                  <Text style={styles.exerciseDetail}>{ex.detail}</Text>
                </View>
              ))}
            </View>
          )}

          <Text style={styles.caption}>{post.caption}</Text>
          {post.hashtags ? <Text style={styles.hashtagsText}>{post.hashtags}</Text> : null}

          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={togglePostLike}>
              <Ionicons
                name={liked ? "heart" : "heart-outline"}
                size={22}
                color={liked ? Colors.error : Colors.textSecondary}
              />
              <Text style={styles.actionCount}>{post.likes?.length || 0}</Text>
            </TouchableOpacity>
            <View style={styles.actionBtn}>
              <Ionicons name="chatbubble-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.actionCount}>{totalComments}</Text>
            </View>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => Share.share({ message: `${post.authorName}: ${post.caption}` })}
            >
              <Ionicons name="share-social-outline" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity hitSlop={10} onPress={toggleBookmark}>
              <Ionicons
                name={bookmarked ? "bookmark" : "bookmark-outline"}
                size={20}
                color={bookmarked ? Colors.primary : Colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.commentsSection}>
            <Text style={styles.commentsTitle}>Comments ({totalComments})</Text>
            {topLevelComments.map((c) => {
              const childReplies = replies.filter((r) => r.parentId === c.id);
              return (
                <View key={c.id}>
                  {renderComment(c)}
                  {childReplies.length > 0 && (
                    <View style={styles.repliesContainer}>{childReplies.map((r) => renderComment(r, true))}</View>
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>

        {replyTarget && (
          <View style={styles.replyIndicator}>
            <Text style={styles.replyIndicatorText}>Replying to @{replyTarget.username}</Text>
            <TouchableOpacity
              onPress={() => {
                setReplyTarget(null);
                setCommentText("");
              }}
            >
              <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>
        )}

        <View style={[styles.inputBar, { paddingBottom: insets.bottom + Spacing.sm }]}>
          <TextInput
            ref={inputRef}
            style={styles.commentInput}
            placeholder={replyTarget ? `Reply to @${replyTarget.username}...` : "Add a comment..."}
            placeholderTextColor={Colors.textMuted}
            value={commentText}
            onChangeText={setCommentText}
            onSubmitEditing={handleAddComment}
            returnKeyType="send"
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleAddComment}>
            <Ionicons name="arrow-up" size={20} color={Colors.background} />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  loadingContainer: { justifyContent: "center", alignItems: "center" },
  emptyText: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.textSecondary },
  backLink: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.md, color: Colors.primary, marginTop: Spacing.md },

  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.lg },
  headerTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.text },
  scrollContent: { paddingBottom: Spacing.xl },

  authorRow: { flexDirection: "row", gap: Spacing.md, alignItems: "center", marginBottom: Spacing.lg },
  authorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  authorAvatarImg: { width: 48, height: 48, borderRadius: 24 },
  authorName: { fontFamily: Fonts.body.bold, fontSize: FontSizes.md, color: Colors.text },
  authorMeta: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textMuted },

  workoutCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  sessionLabelRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: Spacing.sm },
  sessionLabel: { fontFamily: Fonts.body.bold, fontSize: FontSizes.xs, color: Colors.primary, letterSpacing: 1 },
  workoutTitle: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["2xl"],
    color: Colors.text,
    marginBottom: Spacing.lg,
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  statItem: { flex: 1, alignItems: "center" },
  statLabel: { fontFamily: Fonts.body.bold, fontSize: FontSizes.micro, color: Colors.textMuted, letterSpacing: 1, marginBottom: 4 },
  statValue: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.md, color: Colors.text },
  exerciseRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  exerciseName: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textSecondary },
  exerciseDetail: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.text },

  caption: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.text,
    lineHeight: 22,
    marginBottom: Spacing.sm,
  },
  hashtagsText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.primary,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },

  actionsRow: {
    flexDirection: "row",
    gap: Spacing.xl,
    alignItems: "center",
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  actionCount: { fontFamily: Fonts.body.medium, fontSize: FontSizes.sm, color: Colors.textSecondary },

  commentsSection: {},
  commentsTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    marginBottom: Spacing.lg,
  },

  commentCard: { marginBottom: Spacing.md },
  replyCard: { marginBottom: Spacing.sm },
  commentHeader: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, marginBottom: Spacing.xs },
  commentAvatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  replyAvatar: { width: 24, height: 24, borderRadius: 12 },
  commentMeta: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  commentUser: { fontFamily: Fonts.body.bold, fontSize: FontSizes.sm, color: Colors.text },
  commentTime: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textMuted },
  commentLike: { flexDirection: "row", alignItems: "center", gap: 4 },
  commentLikeCount: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textMuted },
  commentText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginLeft: 44,
    marginBottom: 4,
  },
  replyText: { marginLeft: 36 },
  replyBtn: { fontFamily: Fonts.body.bold, fontSize: FontSizes.xs, color: Colors.primary, marginLeft: 44 },

  repliesContainer: {
    marginLeft: Spacing.xl + Spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: Colors.border,
    paddingLeft: Spacing.md,
    marginTop: Spacing.xs,
    marginBottom: Spacing.sm,
  },

  replyIndicator: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  replyIndicatorText: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.primary },

  inputBar: {
    flexDirection: "row",
    gap: Spacing.sm,
    alignItems: "center",
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  commentInput: {
    flex: 1,
    height: 44,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
});
