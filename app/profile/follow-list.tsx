import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface UserItem {
  uid: string;
  displayName: string;
  username: string;
  photoURL?: string;
  bio?: string;
}

type Tab = "followers" | "following";

export default function FollowListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { tab } = useLocalSearchParams<{ tab: string }>();
  const [activeTab, setActiveTab] = useState<Tab>((tab as Tab) || "followers");
  const [followers, setFollowers] = useState<UserItem[]>([]);
  const [following, setFollowing] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);

  const uid = auth.currentUser?.uid;

  useEffect(() => {
    if (!uid) return;
    (async () => {
      try {
        const followersQ = query(collection(db, "follows"), where("followingId", "==", uid));
        const followersSnap = await getDocs(followersQ);
        const followerIds = followersSnap.docs.map((d) => d.data().followerId);

        const followingQ = query(collection(db, "follows"), where("followerId", "==", uid));
        const followingSnap = await getDocs(followingQ);
        const followingIds = followingSnap.docs.map((d) => d.data().followingId);

        const fetchUsers = async (ids: string[]): Promise<UserItem[]> => {
          const users: UserItem[] = [];
          for (const id of ids) {
            const snap = await getDoc(doc(db, "users", id));
            if (snap.exists()) {
              const data = snap.data();
              users.push({
                uid: id,
                displayName: data.displayName || "User",
                username: data.username || `@${data.email?.split("@")[0] || "user"}`,
                photoURL: data.photoURL,
                bio: data.bio,
              });
            }
          }
          return users;
        };

        setFollowers(await fetchUsers(followerIds));
        setFollowing(await fetchUsers(followingIds));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [uid]);

  const data = activeTab === "followers" ? followers : following;

  const renderItem = ({ item }: { item: UserItem }) => (
    <TouchableOpacity
      style={styles.userCard}
      activeOpacity={0.7}
      onPress={() => router.push({ pathname: "/profile/user", params: { userId: item.uid } })}
    >
      <View style={styles.userAvatar}>
        {item.photoURL ? (
          <Image source={{ uri: item.photoURL }} style={styles.userAvatarImg} />
        ) : (
          <Ionicons name="person" size={20} color={Colors.textMuted} />
        )}
      </View>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.displayName}</Text>
        <Text style={styles.userUsername}>{item.username}</Text>
        {item.bio ? (
          <Text style={styles.userBio} numberOfLines={1}>
            {item.bio}
          </Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{activeTab === "followers" ? "Followers" : "Following"}</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "followers" && styles.tabActive]}
          onPress={() => setActiveTab("followers")}
        >
          <Text style={[styles.tabText, activeTab === "followers" && styles.tabTextActive]}>
            Followers ({followers.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "following" && styles.tabActive]}
          onPress={() => setActiveTab("following")}
        >
          <Text style={[styles.tabText, activeTab === "following" && styles.tabTextActive]}>
            Following ({following.length})
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.uid}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyText}>
                {activeTab === "followers" ? "No followers yet" : "Not following anyone"}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  headerTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.text },

  tabRow: { flexDirection: "row", marginBottom: Spacing.lg, gap: Spacing.sm },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
  },
  tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.textSecondary },
  tabTextActive: { color: Colors.background },

  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  listContent: { paddingBottom: Spacing["3xl"] },

  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  userAvatar: {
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
  userAvatarImg: { width: 48, height: 48, borderRadius: 24 },
  userInfo: { flex: 1 },
  userName: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.md, color: Colors.text },
  userUsername: { fontFamily: Fonts.body.regular, fontSize: FontSizes.sm, color: Colors.textMuted },
  userBio: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },

  emptyState: { alignItems: "center", paddingTop: 60, gap: Spacing.sm },
  emptyText: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.md, color: Colors.textSecondary },
});
