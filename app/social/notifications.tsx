import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Notification {
  id: string;
  type: "streak" | "comment" | "ai" | "follow" | "pr" | "report";
  icon: string;
  title: string;
  body?: string;
  timeAgo: string;
  unread: boolean;
  highlight?: boolean;
}

const MOCK_NOTIFICATIONS: { section: string; items: Notification[] }[] = [
  {
    section: "TODAY",
    items: [
      {
        id: "1",
        type: "streak",
        icon: "flame",
        title: "Streak Alert",
        body: "Don't break your 12-day streak!",
        timeAgo: "1h ago",
        unread: true,
        highlight: true,
      },
      {
        id: "2",
        type: "comment",
        icon: "person",
        title: "mike_lifts commented on your post",
        timeAgo: "2h ago",
        unread: true,
      },
      {
        id: "3",
        type: "ai",
        icon: "fitness",
        title: "FitAI",
        body: "Your Tuesday routine is ready",
        timeAgo: "3h ago",
        unread: true,
        highlight: true,
      },
    ],
  },
  {
    section: "YESTERDAY",
    items: [
      {
        id: "4",
        type: "follow",
        icon: "person-add",
        title: "sarah_gym started following you",
        timeAgo: "20h ago",
        unread: false,
      },
      {
        id: "5",
        type: "pr",
        icon: "trophy",
        title: "New PR!",
        body: "100kg Bench Press",
        timeAgo: "22h ago",
        unread: false,
        highlight: true,
      },
      { id: "6", type: "report", icon: "stats-chart", title: "Weekly Report ready", timeAgo: "23h ago", unread: false },
    ],
  },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const markAllRead = () => {
    setNotifications((prev) =>
      prev.map((section) => ({
        ...section,
        items: section.items.map((item) => ({ ...item, unread: false })),
      })),
    );
  };

  const handleNotificationPress = (item: Notification) => {
    setNotifications((prev) =>
      prev.map((section) => ({
        ...section,
        items: section.items.map((n) => (n.id === item.id ? { ...n, unread: false } : n)),
      })),
    );

    switch (item.type) {
      case "streak":
      case "report":
        router.push("/(tabs)/record");
        break;
      case "comment":
        router.push("/social/post-detail");
        break;
      case "ai":
        router.push("/social/ai-chat");
        break;
      case "follow":
        router.push("/(tabs)/profile");
        break;
      case "pr":
        router.push("/(tabs)/record");
        break;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity onPress={markAllRead}>
          <Text style={styles.markReadBtn}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {notifications.map((section) => (
          <View key={section.section}>
            <Text style={styles.sectionLabel}>{section.section}</Text>
            {section.items.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.notifCard, item.highlight && styles.notifHighlight]}
                activeOpacity={0.7}
                onPress={() => handleNotificationPress(item)}
              >
                {item.unread && <View style={styles.unreadDot} />}

                <View style={styles.notifIcon}>
                  {item.type === "comment" || item.type === "follow" ? (
                    <View style={styles.notifAvatar}>
                      <Ionicons name={item.icon as any} size={16} color={Colors.textMuted} />
                    </View>
                  ) : (
                    <View style={styles.notifIconCircle}>
                      <Ionicons name={item.icon as any} size={18} color={Colors.primary} />
                    </View>
                  )}
                </View>

                <View style={styles.notifContent}>
                  <Text style={[styles.notifTitle, item.unread && styles.notifTitleUnread]}>
                    {item.title}
                    {item.unread && <Text style={styles.unreadIndicator}> •</Text>}
                  </Text>
                  {item.body && <Text style={styles.notifBody}>{item.body}</Text>}
                </View>

                <Text style={styles.notifTime}>{item.timeAgo}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        <Text style={styles.endText}>END OF NOTIFICATIONS</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.lg },
  headerTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.text },
  markReadBtn: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.primary },

  scrollContent: { paddingBottom: Spacing["3xl"] },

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
  notifAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
  },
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
