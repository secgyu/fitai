import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { Post } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { useCallback, useState } from "react";
import { Image, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface UserProfile {
  displayName?: string;
  username?: string;
  bio?: string;
  photoURL?: string;
  weight?: number;
  height?: number;
  goal?: string;
  fitnessLevel?: string;
}

interface Achievement {
  icon: string;
  label: string;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [workoutCount, setWorkoutCount] = useState(0);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [myPosts, setMyPosts] = useState<Post[]>([]);
  const [postsView, setPostsView] = useState<"grid" | "video">("grid");

  useFocusEffect(
    useCallback(() => {
      const user = auth.currentUser;
      if (!user) return;
      (async () => {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) setProfile(snap.data() as UserProfile);

        const sessionsQ = query(collection(db, "sessions"), where("userId", "==", user.uid));
        const sessionsSnap = await getDocs(sessionsQ);
        setWorkoutCount(sessionsSnap.size);

        const followersQ = query(collection(db, "follows"), where("followingId", "==", user.uid));
        const followersSnap = await getDocs(followersQ);
        setFollowersCount(followersSnap.size);

        const followingQ = query(collection(db, "follows"), where("followerId", "==", user.uid));
        const followingSnap = await getDocs(followingQ);
        setFollowingCount(followingSnap.size);

        const postsQ = query(collection(db, "posts"), where("authorId", "==", user.uid));
        const postsSnap = await getDocs(postsQ);
        const userPosts = postsSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as Post)
          .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        setMyPosts(userPosts);
      })();
    }, []),
  );

  const user = auth.currentUser;
  const displayName = profile?.displayName || user?.displayName || "User";
  const email = user?.email || "";
  const username = profile?.username || `@${email.split("@")[0]}`;
  const goalLabel =
    profile?.goal === "lose"
      ? "Lose Weight"
      : profile?.goal === "muscle"
        ? "Build Muscle"
        : profile?.goal === "health"
          ? "Stay Healthy"
          : profile?.goal || "—";

  const achievements: Achievement[] = [];
  if (workoutCount >= 1) achievements.push({ icon: "flame", label: `${workoutCount} Day Streak` });
  if (workoutCount >= 10) achievements.push({ icon: "trophy", label: `${workoutCount} Workouts` });
  if (workoutCount >= 50) achievements.push({ icon: "medal", label: "50 Club" });
  if (achievements.length === 0) achievements.push({ icon: "star", label: "Getting Started" });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerLogo}>FitAI</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity
            hitSlop={10}
            onPress={() =>
              Share.share({
                message: `Check out ${displayName}'s profile on FitAI! ${workoutCount} workouts completed.`,
              })
            }
          >
            <Ionicons name="share-social-outline" size={22} color={Colors.text} />
          </TouchableOpacity>
          <TouchableOpacity hitSlop={10} onPress={() => router.push("/profile/settings")}>
            <Ionicons name="settings-outline" size={22} color={Colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.avatarSection}>
          <TouchableOpacity style={styles.avatarRing} onPress={() => router.push("/profile/edit")} activeOpacity={0.8}>
            {profile?.photoURL ? (
              <Image source={{ uri: profile.photoURL }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={40} color={Colors.textMuted} />
              </View>
            )}
            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={12} color={Colors.background} />
            </View>
          </TouchableOpacity>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.username}>{username}</Text>
          {profile?.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}
          <Text style={styles.bioMeta}>
            {profile?.fitnessLevel || "Beginner"} · {goalLabel}
          </Text>
        </View>

        <View style={styles.statsRow}>
          <TouchableOpacity
            style={styles.statBox}
            onPress={() => router.push({ pathname: "/profile/follow-list", params: { tab: "followers" } })}
          >
            <Text style={styles.statValue}>{followersCount}</Text>
            <Text style={styles.statLabel}>FOLLOWERS</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.statBox}
            onPress={() => router.push({ pathname: "/profile/follow-list", params: { tab: "following" } })}
          >
            <Text style={styles.statValue}>{followingCount}</Text>
            <Text style={styles.statLabel}>FOLLOWING</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statBox} onPress={() => router.push("/profile/workout-history")}>
            <Text style={styles.statValue}>{workoutCount}</Text>
            <Text style={styles.statLabel}>WORKOUTS</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ACHIEVEMENTS</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.achievementList}>
            {achievements.map((a, i) => (
              <View key={i} style={styles.achievementCard}>
                <View style={styles.achievementIcon}>
                  <Ionicons name={a.icon as any} size={16} color={Colors.primary} />
                </View>
                <Text style={styles.achievementLabel}>{a.label}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={styles.bodyStatsCard}>
          <View style={styles.bodyStatsHeader}>
            <Text style={styles.bodyStatsTitle}>Body Stats</Text>
            <TouchableOpacity onPress={() => router.push("/profile/settings")}>
              <Text style={styles.updateLink}>Update Stats →</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.bodyStatsRow}>
            <View style={styles.bodyStat}>
              <Text style={styles.bodyStatLabel}>WEIGHT</Text>
              <Text style={styles.bodyStatValue}>
                {profile?.weight ?? "—"} <Text style={styles.bodyStatUnit}>kg</Text>
              </Text>
            </View>
            <View style={styles.bodyStat}>
              <Text style={styles.bodyStatLabel}>HEIGHT</Text>
              <Text style={styles.bodyStatValue}>
                {profile?.height ?? "—"} <Text style={styles.bodyStatUnit}>cm</Text>
              </Text>
            </View>
            <View style={styles.bodyStat}>
              <Text style={styles.bodyStatLabel}>GOAL</Text>
              <Text style={[styles.bodyStatValue, { color: Colors.primary }]}>
                {goalLabel === "Build Muscle" ? "Gain" : goalLabel === "Lose Weight" ? "Cut" : "Health"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.postsHeader}>
            <Text style={styles.postsTitle}>My Posts</Text>
            <View style={styles.postsToggle}>
              <TouchableOpacity style={styles.postsToggleBtn} onPress={() => setPostsView("grid")}>
                <Ionicons name="grid" size={18} color={postsView === "grid" ? Colors.primary : Colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.postsToggleBtn} onPress={() => setPostsView("video")}>
                <Ionicons
                  name="videocam-outline"
                  size={18}
                  color={postsView === "video" ? Colors.primary : Colors.textMuted}
                />
              </TouchableOpacity>
            </View>
          </View>
          {myPosts.length === 0 ? (
            <View style={styles.emptyPosts}>
              <Ionicons name="images-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyPostsText}>No posts yet</Text>
              <Text style={styles.emptyPostsSubtext}>Share your workout journey!</Text>
            </View>
          ) : (
            <View style={styles.postsGrid}>
              {myPosts.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  style={styles.postGridItem}
                  activeOpacity={0.7}
                  onPress={() => router.push({ pathname: "/social/post-detail", params: { postId: p.id } })}
                >
                  <View style={styles.postGridContent}>
                    <Ionicons name="barbell-outline" size={20} color={Colors.primary} />
                    <Text style={styles.postGridTitle} numberOfLines={2}>
                      {p.workoutTitle || "Post"}
                    </Text>
                  </View>
                  <View style={styles.postGridFooter}>
                    <Ionicons name="heart" size={12} color={Colors.error} />
                    <Text style={styles.postGridStat}>{p.likes?.length || 0}</Text>
                    <Ionicons name="chatbubble" size={12} color={Colors.textMuted} />
                    <Text style={styles.postGridStat}>{p.commentCount || 0}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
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
  headerLogo: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.xl, color: Colors.primary },
  headerIcons: { flexDirection: "row", gap: Spacing.lg },

  scrollContent: { paddingBottom: Spacing["3xl"] },

  avatarSection: { alignItems: "center", paddingVertical: Spacing.lg },
  avatarRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
    position: "relative",
  },
  avatar: { width: 90, height: 90, borderRadius: 45 },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  cameraBadge: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.background,
  },
  name: { fontFamily: Fonts.heading.bold, fontSize: FontSizes["2xl"], color: Colors.text, marginBottom: 2 },
  username: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },
  bio: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.text,
    textAlign: "center",
    marginBottom: 4,
    paddingHorizontal: Spacing.xl,
    lineHeight: 20,
  },
  bioMeta: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textSecondary, fontStyle: "italic" },

  statsRow: {
    flexDirection: "row",
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.xl,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderRightWidth: 1,
    borderRightColor: Colors.border,
  },
  statValue: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.xl, color: Colors.text, marginBottom: 4 },
  statLabel: { fontFamily: Fonts.body.bold, fontSize: FontSizes.xxs, color: Colors.textMuted, letterSpacing: 1 },

  section: { marginBottom: Spacing.xl, paddingHorizontal: Spacing.xl },
  sectionTitle: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginBottom: Spacing.md,
  },

  achievementList: { gap: Spacing.sm },
  achievementCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  achievementIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${Colors.primary}20`,
    justifyContent: "center",
    alignItems: "center",
  },
  achievementLabel: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.xs, color: Colors.text },

  bodyStatsCard: {
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bodyStatsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  bodyStatsTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.text },
  updateLink: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.primary },
  bodyStatsRow: { flexDirection: "row" },
  bodyStat: { flex: 1 },
  bodyStatLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xxs,
    color: Colors.textMuted,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  bodyStatValue: { fontFamily: Fonts.heading.bold, fontSize: FontSizes.xl, color: Colors.text },
  bodyStatUnit: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textSecondary },

  postsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  postsTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.xl, color: Colors.text },
  postsToggle: { flexDirection: "row", gap: Spacing.md },
  postsToggleBtn: { padding: 4 },

  emptyPosts: { alignItems: "center", paddingVertical: Spacing["2xl"], gap: Spacing.sm },
  emptyPostsText: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.md, color: Colors.textSecondary },
  emptyPostsSubtext: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textMuted },

  postsGrid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  postGridItem: {
    width: "48%",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    justifyContent: "space-between",
    minHeight: 100,
  },
  postGridContent: { gap: Spacing.sm, flex: 1 },
  postGridTitle: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.text },
  postGridFooter: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: Spacing.sm },
  postGridStat: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textMuted, marginRight: 6 },
});
