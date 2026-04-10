import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { Post } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import { Share, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface PostContentProps {
  post: Post;
  liked: boolean;
  bookmarked: boolean;
  totalComments: number;
  onToggleLike: () => void;
  onToggleBookmark: () => void;
}

export default function PostContent({
  post,
  liked,
  bookmarked,
  totalComments,
  onToggleLike,
  onToggleBookmark,
}: PostContentProps) {
  return (
    <>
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
        <TouchableOpacity style={styles.actionBtn} onPress={onToggleLike}>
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
        <TouchableOpacity hitSlop={10} onPress={onToggleBookmark}>
          <Ionicons
            name={bookmarked ? "bookmark" : "bookmark-outline"}
            size={20}
            color={bookmarked ? Colors.primary : Colors.textSecondary}
          />
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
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
  statLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.micro,
    color: Colors.textMuted,
    letterSpacing: 1,
    marginBottom: 4,
  },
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
});
