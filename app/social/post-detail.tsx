import { useAlert } from "@/components/CustomAlert";
import ScreenHeader from "@/components/ScreenHeader";
import ScreenLoader from "@/components/ScreenLoader";
import UserAvatar from "@/components/UserAvatar";
import { Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { createNotification } from "@/lib/notifications";
import { timeAgo } from "@/lib/utils";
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
import CommentCard from "@/components/social/CommentCard";
import PostContent from "@/components/social/PostContent";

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
        <ScreenLoader />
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

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
        <ScreenHeader
          title="Post"
          right={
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
          }
        />

        <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.authorRow}>
            <UserAvatar photoURL={post.authorPhotoURL} size={48} />
            <View style={{ flex: 1 }}>
              <Text style={styles.authorName}>{post.authorName}</Text>
              <Text style={styles.authorMeta}>
                {timeAgo(createdDate)} · {post.authorUsername}
              </Text>
            </View>
          </View>

          <PostContent
            post={post}
            liked={liked}
            bookmarked={bookmarked}
            totalComments={totalComments}
            onToggleLike={togglePostLike}
            onToggleBookmark={toggleBookmark}
          />

          <View style={styles.commentsSection}>
            <Text style={styles.commentsTitle}>Comments ({totalComments})</Text>
            {topLevelComments.map((c) => {
              const childReplies = replies.filter((r) => r.parentId === c.id);
              return (
                <View key={c.id}>
                  <CommentCard comment={c} uid={uid} onToggleLike={toggleCommentLike} onReply={handleReply} />
                  {childReplies.length > 0 && (
                    <View style={styles.repliesContainer}>
                      {childReplies.map((r) => (
                        <CommentCard key={r.id} comment={r} uid={uid} isReply onToggleLike={toggleCommentLike} />
                      ))}
                    </View>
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

  scrollContent: { paddingBottom: Spacing.xl },

  authorRow: { flexDirection: "row", gap: Spacing.md, alignItems: "center", marginBottom: Spacing.lg },
  authorName: { fontFamily: Fonts.body.bold, fontSize: FontSizes.md, color: Colors.text },
  authorMeta: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textMuted },

  commentsSection: {},
  commentsTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    marginBottom: Spacing.lg,
  },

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
    borderRadius: 12,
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
