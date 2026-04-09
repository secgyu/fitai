import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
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

interface Comment {
  id: string;
  username: string;
  timeAgo: string;
  text: string;
  likes: number;
}

const MOCK_COMMENTS: Comment[] = [
  {
    id: "1",
    username: "Marcus_Vane",
    timeAgo: "1h ago",
    text: "Congrats on the PR!! What\u2019s your program? The technique looks incredibly solid man. Keep it up!",
    likes: 12,
  },
  {
    id: "2",
    username: "Sarah_FitCoach",
    timeAgo: "45m ago",
    text: "That stance tweak is a classic AI insight. It really helps with posterior chain engagement. Awesome work Alex!",
    likes: 4,
  },
  {
    id: "3",
    username: "Jordan_Lifts",
    timeAgo: "12m ago",
    text: "Absolute beast! I'm trying that same workout tomorrow. Wish me luck!",
    likes: 0,
  },
];

export default function PostDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [liked, setLiked] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState(MOCK_COMMENTS);

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    const newComment: Comment = {
      id: Date.now().toString(),
      username: "You",
      timeAgo: "now",
      text: commentText.trim(),
      likes: 0,
    };
    setComments([...comments, newComment]);
    setCommentText("");
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
            <Ionicons name="chevron-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Post</Text>
          <TouchableOpacity hitSlop={10}>
            <Ionicons name="ellipsis-horizontal" size={20} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.authorRow}>
            <View style={styles.authorAvatar}>
              <Ionicons name="person" size={20} color={Colors.textMuted} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.authorNameRow}>
                <Text style={styles.authorName}>Alex_Lift</Text>
                <View style={styles.proBadge}>
                  <Text style={styles.proBadgeText}>PRO</Text>
                </View>
              </View>
              <Text style={styles.authorMeta}>2 hours ago · Silver Powerhouse Gym</Text>
            </View>
          </View>

          <View style={styles.workoutCard}>
            <View style={styles.sessionLabelRow}>
              <Ionicons name="flash" size={14} color={Colors.primary} />
              <Text style={styles.sessionLabel}>STRENGTH SESSION</Text>
            </View>
            <Text style={styles.workoutTitle}>Deadlift Progression{"\n"}Phase 1</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>VOLUME</Text>
                <Text style={styles.statValue}>12,450</Text>
                <Text style={styles.statUnit}>kg</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>DURATION</Text>
                <Text style={styles.statValue}>74</Text>
                <Text style={styles.statUnit}>min</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>AVG HR</Text>
                <Text style={styles.statValue}>142</Text>
                <Text style={styles.statUnit}>bpm</Text>
              </View>
            </View>
          </View>

          <Text style={styles.caption}>
            {
              "Finally broke through my plateau today! 180kg felt surprisingly smooth for 3 reps. The AI's suggestion to tweak my stance by 2cm made all the difference in power transfer. Who else is hitting legs today?"
            }
          </Text>
          <Text style={styles.hashtags}>#StrengthTraining #Deadlift #FitAI{"\n"}#PersonalRecord</Text>

          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => setLiked(!liked)}>
              <Ionicons
                name={liked ? "heart" : "heart-outline"}
                size={22}
                color={liked ? Colors.error : Colors.textSecondary}
              />
              <Text style={styles.actionCount}>{248 + (liked ? 1 : 0)}</Text>
            </TouchableOpacity>
            <View style={styles.actionBtn}>
              <Ionicons name="chatbubble-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.actionCount}>{comments.length}</Text>
            </View>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => Share.share({ message: "Check out this workout on FitAI!" })}
            >
              <Ionicons name="share-social-outline" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity hitSlop={10}>
              <Ionicons name="bookmark-outline" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.commentsSection}>
            <Text style={styles.commentsTitle}>Comments ({comments.length})</Text>
            {comments.map((c) => (
              <View key={c.id} style={styles.commentCard}>
                <View style={styles.commentHeader}>
                  <View style={styles.commentAvatarSmall}>
                    <Ionicons name="person" size={14} color={Colors.textMuted} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.commentMeta}>
                      <Text style={styles.commentUser}>{c.username}</Text>
                      <Text style={styles.commentTime}>{c.timeAgo}</Text>
                    </View>
                  </View>
                  <View style={styles.commentLike}>
                    <Ionicons name="heart-outline" size={14} color={Colors.textMuted} />
                    {c.likes > 0 && <Text style={styles.commentLikeCount}>{c.likes}</Text>}
                  </View>
                </View>
                <Text style={styles.commentText}>{c.text}</Text>
                <TouchableOpacity>
                  <Text style={styles.replyBtn}>REPLY</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </ScrollView>

        <View style={[styles.inputBar, { paddingBottom: insets.bottom + Spacing.sm }]}>
          <TextInput
            style={styles.commentInput}
            placeholder="Add a comment...."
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
  },
  authorNameRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  authorName: { fontFamily: Fonts.body.bold, fontSize: FontSizes.md, color: Colors.text },
  proBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  proBadgeText: { fontFamily: Fonts.body.bold, fontSize: 10, color: Colors.background },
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
  sessionLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.primary,
    letterSpacing: 1,
  },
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
  },
  statItem: { flex: 1, alignItems: "center" },
  statLabel: { fontFamily: Fonts.body.bold, fontSize: 9, color: Colors.textMuted, letterSpacing: 1, marginBottom: 4 },
  statValue: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.xl, color: Colors.text },
  statUnit: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textMuted },

  caption: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.text,
    lineHeight: 22,
    marginBottom: Spacing.sm,
  },
  hashtags: {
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
  commentCard: { marginBottom: Spacing.lg },
  commentHeader: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, marginBottom: Spacing.xs },
  commentAvatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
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
  replyBtn: { fontFamily: Fonts.body.bold, fontSize: FontSizes.xs, color: Colors.primary, marginLeft: 44 },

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
