import EmptyState from "@/components/EmptyState";
import ScreenLoader from "@/components/ScreenLoader";
import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { collection, doc, onSnapshot, query, updateDoc, where, writeBatch } from "firebase/firestore";
import { useEffect, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface NotifItem {
  id: string;
  type: string;
  icon: string;
  title: string;
  body?: string;
  relatedId?: string;
  read: boolean;
  createdAt: { toDate?: () => Date } | Date;
}

function notifCreatedAtToDate(c: NotifItem["createdAt"]): Date {
  if (c instanceof Date) return c;
  return c.toDate?.() ?? new Date();
}

function notifCreatedAtToMillis(c: NotifItem["createdAt"]): number {
  if (c instanceof Date) return c.getTime();
  return (c as { toMillis?: () => number }).toMillis?.() ?? 0;
}

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function groupByDate(items: NotifItem[]): { section: string; data: NotifItem[] }[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const groups: Record<string, NotifItem[]> = {};
  for (const item of items) {
    const d = notifCreatedAtToDate(item.createdAt);
    let label: string;
    if (d >= today) label = "TODAY";
    else if (d >= yesterday) label = "YESTERDAY";
    else label = "EARLIER";

    if (!groups[label]) groups[label] = [];
    groups[label].push(item);
  }

  const order = ["TODAY", "YESTERDAY", "EARLIER"];
  return order.filter((s) => groups[s]).map((s) => ({ section: s, data: groups[s] }));
}

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const uid = auth.currentUser?.uid;

  const [notifications, setNotifications] = useState<NotifItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!uid) return;
    const q = query(collection(db, "notifications"), where("userId", "==", uid));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as NotifItem)
          .sort((a, b) => notifCreatedAtToMillis(b.createdAt) - notifCreatedAtToMillis(a.createdAt));
        setNotifications(items);
        setLoading(false);
        setRefreshing(false);
      },
      () => {
        setLoading(false);
      },
    );
    return () => unsubscribe();
  }, [uid]);

  const handleRefresh = () => {
    setRefreshing(true);
    // onSnapshot will update automatically, just show spinner briefly
    setTimeout(() => setRefreshing(false), 500);
  };

  const markAllRead = async () => {
    if (!uid) return;
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;

    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

    const batch = writeBatch(db);
    for (const n of unread) {
      batch.update(doc(db, "notifications", n.id), { read: true });
    }
    try {
      await batch.commit();
    } catch {}
  };

  const handlePress = async (item: NotifItem) => {
    if (!item.read) {
      setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
      try {
        await updateDoc(doc(db, "notifications", item.id), { read: true });
      } catch {}
    }

    switch (item.type) {
      case "follow":
        if (item.relatedId) router.push({ pathname: "/profile/user", params: { userId: item.relatedId } });
        else router.push("/(tabs)/profile");
        break;
      case "like":
      case "comment":
        if (item.relatedId) router.push({ pathname: "/social/post-detail", params: { postId: item.relatedId } });
        break;
      case "streak":
      case "workout":
        router.push("/(tabs)/record");
        break;
      case "ai":
        router.push("/social/ai-chat");
        break;
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const grouped = groupByDate(notifications);

  const renderNotif = (item: NotifItem) => {
    const highlight = item.type === "streak" || item.type === "ai" || item.type === "workout";
    return (
      <TouchableOpacity
        key={item.id}
        style={[styles.notifCard, highlight && styles.notifHighlight]}
        activeOpacity={0.7}
        onPress={() => handlePress(item)}
      >
        {!item.read && <View style={styles.unreadDot} />}
        <View style={styles.notifIcon}>
          <View
            style={[styles.notifIconCircle, (item.type === "comment" || item.type === "follow") && styles.notifAvatar]}
          >
            <Ionicons
              name={(item.icon || "notifications") as keyof typeof Ionicons.glyphMap}
              size={18}
              color={item.type === "comment" || item.type === "follow" ? Colors.textMuted : Colors.primary}
            />
          </View>
        </View>
        <View style={styles.notifContent}>
          <Text style={[styles.notifTitle, !item.read && styles.notifTitleUnread]}>
            {item.title}
            {!item.read && <Text style={styles.unreadIndicator}> •</Text>}
          </Text>
          {item.body ? <Text style={styles.notifBody}>{item.body}</Text> : null}
        </View>
        <Text style={styles.notifTime}>{timeAgo(notifCreatedAtToDate(item.createdAt))}</Text>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ScreenLoader />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unreadCount > 0 ? (
          <TouchableOpacity onPress={markAllRead}>
            <Text style={styles.markReadBtn}>Mark all read</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 80 }} />
        )}
      </View>

      <FlatList
        data={grouped}
        keyExtractor={(item) => item.section}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} />}
        renderItem={({ item: group }) => (
          <View>
            <Text style={styles.sectionLabel}>{group.section}</Text>
            {group.data.map(renderNotif)}
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="notifications-off-outline"
            title="No notifications yet"
            subtitle="When someone follows you, likes or comments on your post, you'll see it here."
          />
        }
        ListFooterComponent={notifications.length > 0 ? <Text style={styles.endText}>END OF NOTIFICATIONS</Text> : null}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.lg },
  headerTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.text },
  markReadBtn: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.primary },

  scrollContent: { paddingBottom: Spacing["3xl"], flexGrow: 1 },

  sectionLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: Spacing.md,
    marginTop: Spacing.md,
  },

  notifCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    position: "relative",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  notifHighlight: { borderLeftWidth: 3, borderLeftColor: Colors.primary },

  unreadDot: {
    position: "absolute",
    top: Spacing.md,
    right: Spacing.md,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },

  notifIcon: { width: 40, height: 40, justifyContent: "center", alignItems: "center" },
  notifAvatar: { backgroundColor: Colors.surfaceLight },
  notifIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Colors.primary}15`,
    justifyContent: "center",
    alignItems: "center",
  },

  notifContent: { flex: 1 },
  notifTitle: { fontFamily: Fonts.body.medium, fontSize: FontSizes.sm, color: Colors.textSecondary, lineHeight: 20 },
  notifTitleUnread: { fontFamily: Fonts.body.bold, color: Colors.text },
  unreadIndicator: { color: Colors.primary },
  notifBody: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textMuted, marginTop: 2 },

  notifTime: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textMuted },

  endText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    textAlign: "center",
    letterSpacing: 2,
    marginTop: Spacing.xl,
  },
});
