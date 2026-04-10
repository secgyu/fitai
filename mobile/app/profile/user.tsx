import { useAlert } from "@/components/CustomAlert";
import EmptyState from "@/components/EmptyState";
import ScreenHeader from "@/components/ScreenHeader";
import UserAvatar from "@/components/UserAvatar";
import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { createNotification } from "@/lib/notifications";
import { Post } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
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

export default function UserProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { showAlert } = useAlert();
  const myUid = auth.currentUser?.uid;

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [workoutCount, setWorkoutCount] = useState(0);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    if (!userId) return;
    (async () => {
      const snap = await getDoc(doc(db, "users", userId));
      if (snap.exists()) setProfile(snap.data() as UserProfile);

      const sessionsSnap = await getDocs(query(collection(db, "sessions"), where("userId", "==", userId)));
      setWorkoutCount(sessionsSnap.size);

      const followersSnap = await getDocs(query(collection(db, "follows"), where("followingId", "==", userId)));
      setFollowersCount(followersSnap.size);

      const followingSnap = await getDocs(query(collection(db, "follows"), where("followerId", "==", userId)));
      setFollowingCount(followingSnap.size);

      if (myUid) {
        const myFollowSnap = await getDocs(
          query(collection(db, "follows"), where("followerId", "==", myUid), where("followingId", "==", userId)),
        );
        setIsFollowing(!myFollowSnap.empty);
      }

      const postsSnap = await getDocs(query(collection(db, "posts"), where("authorId", "==", userId)));
      setPosts(
        postsSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as Post)
          .sort((a, b) => {
            const bTime = b.createdAt instanceof Date ? b.createdAt.getTime() : (b.createdAt?.toMillis?.() ?? 0);
            const aTime = a.createdAt instanceof Date ? a.createdAt.getTime() : (a.createdAt?.toMillis?.() ?? 0);
            return bTime - aTime;
          }),
      );
    })();
  }, [userId, myUid]);

  const toggleFollow = async () => {
    if (!myUid || !userId || myUid === userId) return;
    if (isFollowing) {
      showAlert("Unfollow", `Unfollow ${profile?.displayName}?`, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Unfollow",
          style: "destructive",
          onPress: async () => {
            setIsFollowing(false);
            setFollowersCount((c) => c - 1);
            const snap = await getDocs(
              query(collection(db, "follows"), where("followerId", "==", myUid), where("followingId", "==", userId)),
            );
            for (const d of snap.docs) await deleteDoc(doc(db, "follows", d.id));
          },
        },
      ]);
    } else {
      setIsFollowing(true);
      setFollowersCount((c) => c + 1);
      await addDoc(collection(db, "follows"), { followerId: myUid, followingId: userId, createdAt: new Date() });
      const senderName = auth.currentUser?.displayName || "Someone";
      createNotification({
        recipientId: userId,
        senderId: myUid,
        senderName,
        type: "follow",
        title: `${senderName} started following you`,
        relatedId: myUid,
      });
    }
  };

  const isMe = myUid === userId;
  const displayName = profile?.displayName || "User";
  const username = profile?.username || "@user";
  const goalLabel =
    profile?.goal === "lose"
      ? "Lose Weight"
      : profile?.goal === "muscle"
        ? "Build Muscle"
        : profile?.goal === "health"
          ? "Stay Healthy"
          : "—";

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <ScreenHeader title={displayName} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrap}>
            <UserAvatar photoURL={profile?.photoURL} size={90} showBorder borderColor={Colors.primary} />
          </View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.username}>{username}</Text>
          {profile?.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}
          <Text style={styles.bioMeta}>
            {profile?.fitnessLevel || "Beginner"} · {goalLabel}
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{followersCount}</Text>
            <Text style={styles.statLabel}>FOLLOWERS</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{followingCount}</Text>
            <Text style={styles.statLabel}>FOLLOWING</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{workoutCount}</Text>
            <Text style={styles.statLabel}>WORKOUTS</Text>
          </View>
        </View>

        {!isMe && (
          <TouchableOpacity
            style={[styles.followButton, isFollowing && styles.followingButton]}
            onPress={toggleFollow}
            activeOpacity={0.8}
          >
            <Ionicons
              name={isFollowing ? "checkmark" : "person-add-outline"}
              size={18}
              color={isFollowing ? Colors.primary : Colors.background}
            />
            <Text style={[styles.followButtonText, isFollowing && styles.followingButtonText]}>
              {isFollowing ? "Following" : "Follow"}
            </Text>
          </TouchableOpacity>
        )}

        <View style={styles.postsSection}>
          <Text style={styles.postsTitle}>Posts ({posts.length})</Text>
          {posts.length === 0 ? (
            <EmptyState icon="images-outline" title="No posts yet" />
          ) : (
            <View style={styles.postsGrid}>
              {posts.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  style={styles.postGridItem}
                  activeOpacity={0.7}
                  onPress={() => router.push({ pathname: "/social/post-detail", params: { postId: p.id } })}
                >
                  <Ionicons name="barbell-outline" size={18} color={Colors.primary} />
                  <Text style={styles.postGridTitle} numberOfLines={2}>
                    {p.workoutTitle || p.caption}
                  </Text>
                  <View style={styles.postGridFooter}>
                    <Ionicons name="heart" size={10} color={Colors.error} />
                    <Text style={styles.postGridStat}>{p.likes?.length || 0}</Text>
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
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  scrollContent: { paddingBottom: Spacing["3xl"] },

  avatarSection: { alignItems: "center", marginBottom: Spacing.lg },
  avatarWrap: { marginBottom: Spacing.md },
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
    marginBottom: Spacing.lg,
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

  followButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    height: 48,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
  },
  followingButton: { backgroundColor: "transparent", borderWidth: 1, borderColor: Colors.primary },
  followButtonText: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.md, color: Colors.background },
  followingButtonText: { color: Colors.primary },

  postsSection: { marginBottom: Spacing.xl },
  postsTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  postsGrid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  postGridItem: {
    width: "48%",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
    minHeight: 90,
  },
  postGridTitle: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.xs, color: Colors.text },
  postGridFooter: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: "auto" },
  postGridStat: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textMuted },
});
