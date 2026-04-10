import UserAvatar from "@/components/UserAvatar";
import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { timeAgo } from "@/lib/utils";
import { Post } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Share, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface PostCardProps {
  post: Post;
  uid?: string;
  followingIds: Set<string>;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onToggleFollow: (userId: string) => void;
  onShowMenu: (post: Post) => void;
  showAlert: (
    title: string,
    message?: string,
    buttons?: { text: string; style?: "default" | "cancel" | "destructive"; onPress?: () => void }[],
  ) => void;
}

export default function PostCard({
  post,
  uid,
  followingIds,
  onToggleLike,
  onToggleBookmark,
  onToggleFollow,
  onShowMenu,
  showAlert,
}: PostCardProps) {
  const router = useRouter();

  const liked = post.likes?.includes(uid || "");
  const bookmarked = post.bookmarks?.includes(uid || "");
  const createdDate = post.createdAt?.toDate?.() ?? new Date();
  const isOwnPost = post.authorId === uid;

  return (
    <View style={styles.postCard}>
      <View style={styles.postAuthor}>
        <TouchableOpacity
          style={styles.authorLeft}
          activeOpacity={0.7}
          onPress={() => {
            if (isOwnPost) router.push("/(tabs)/profile");
            else router.push({ pathname: "/profile/user", params: { userId: post.authorId } });
          }}
        >
          <UserAvatar photoURL={post.authorPhotoURL} size={40} />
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
                  { text: "Unfollow", style: "destructive", onPress: () => onToggleFollow(post.authorId) },
                ])
              }
            >
              <Text style={styles.followingBtnText}>FOLLOWING</Text>
            </TouchableOpacity>
          ) : !isOwnPost ? (
            <TouchableOpacity style={styles.followBtn} onPress={() => onToggleFollow(post.authorId)}>
              <Text style={styles.followBtnText}>FOLLOW</Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity hitSlop={10} onPress={() => onShowMenu(post)}>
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
          <TouchableOpacity style={styles.actionBtn} onPress={() => onToggleLike(post.id!)}>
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
        <TouchableOpacity hitSlop={10} onPress={() => onToggleBookmark(post.id!)}>
          <Ionicons
            name={bookmarked ? "bookmark" : "bookmark-outline"}
            size={20}
            color={bookmarked ? Colors.primary : Colors.textSecondary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  postCard: { marginBottom: Spacing.xl },
  postAuthor: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.md },
  authorLeft: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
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
});
