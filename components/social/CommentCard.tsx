import UserAvatar from "@/components/UserAvatar";
import { Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { timeAgo } from "@/lib/utils";
import { PostComment } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface CommentCardProps {
  comment: PostComment;
  uid?: string;
  isReply?: boolean;
  onToggleLike: (comment: PostComment) => void;
  onReply?: (commentId: string, username: string) => void;
}

export default function CommentCard({ comment, uid, isReply, onToggleLike, onReply }: CommentCardProps) {
  const isLiked = comment.likes?.includes(uid || "");
  const commentDate = comment.createdAt?.toDate?.() ?? new Date();

  return (
    <View style={[styles.commentCard, isReply && styles.replyCard]}>
      <View style={styles.commentHeader}>
        <UserAvatar size={isReply ? 24 : 32} />
        <View style={{ flex: 1 }}>
          <View style={styles.commentMeta}>
            <Text style={styles.commentUser}>{comment.authorName}</Text>
            <Text style={styles.commentTime}>{timeAgo(commentDate)}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.commentLike} onPress={() => onToggleLike(comment)}>
          <Ionicons
            name={isLiked ? "heart" : "heart-outline"}
            size={14}
            color={isLiked ? Colors.error : Colors.textMuted}
          />
          {(comment.likes?.length || 0) > 0 && (
            <Text style={[styles.commentLikeCount, isLiked && { color: Colors.error }]}>{comment.likes.length}</Text>
          )}
        </TouchableOpacity>
      </View>
      <Text style={[styles.commentText, isReply && styles.replyText]}>{comment.text}</Text>
      {!isReply && onReply && (
        <TouchableOpacity onPress={() => onReply(comment.id!, comment.authorName)}>
          <Text style={styles.replyBtn}>REPLY</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  commentCard: { marginBottom: Spacing.md },
  replyCard: { marginBottom: Spacing.sm },
  commentHeader: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, marginBottom: Spacing.xs },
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
});
