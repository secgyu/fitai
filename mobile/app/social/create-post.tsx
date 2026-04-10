import { useAlert } from "@/components/CustomAlert";
import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { auth, db } from "@/lib/firebase";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { addDoc, collection, doc, getDoc } from "firebase/firestore";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const HASHTAG_SUGGESTIONS = [
  "#FitAI",
  "#Workout",
  "#GymLife",
  "#Fitness",
  "#Motivation",
  "#Strength",
  "#Cardio",
  "#LegDay",
  "#ChestDay",
  "#BackDay",
  "#Recovery",
  "#Progress",
];

export default function CreatePostScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showAlert } = useAlert();
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [posting, setPosting] = useState(false);

  const handlePost = async () => {
    const user = auth.currentUser;
    if (!user) return;

    if (!caption.trim()) {
      showAlert("Empty Post", "Please write something before posting.");
      return;
    }

    setPosting(true);
    try {
      const userSnap = await getDoc(doc(db, "users", user.uid));
      const profile = userSnap.data() || {};

      await addDoc(collection(db, "posts"), {
        authorId: user.uid,
        authorName: profile.displayName || user.displayName || "User",
        authorUsername: profile.username || `@${user.email?.split("@")[0]}`,
        authorPhotoURL: profile.photoURL || null,
        caption: caption.trim(),
        hashtags: hashtags.trim() || null,
        likes: [],
        commentCount: 0,
        bookmarks: [],
        createdAt: new Date(),
      });

      router.back();
    } catch {
      showAlert("Error", "Failed to create post.");
    } finally {
      setPosting(false);
    }
  };

  const addHashtag = (tag: string) => {
    const current = hashtags.trim();
    if (current.includes(tag)) return;
    setHashtags(current ? `${current} ${tag}` : tag);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Post</Text>
          <TouchableOpacity
            style={[styles.postBtn, !caption.trim() && styles.postBtnDisabled]}
            onPress={handlePost}
            disabled={posting || !caption.trim()}
          >
            {posting ? (
              <ActivityIndicator size="small" color={Colors.background} />
            ) : (
              <Text style={styles.postBtnText}>Post</Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            style={styles.captionInput}
            placeholder="What's on your mind? Share your workout experience, ask a question, or motivate others..."
            placeholderTextColor={Colors.textMuted}
            value={caption}
            onChangeText={setCaption}
            multiline
            textAlignVertical="top"
            autoFocus
          />

          <View style={styles.hashtagSection}>
            <Text style={styles.hashtagLabel}>HASHTAGS</Text>
            <TextInput
              style={styles.hashtagInput}
              placeholder="#fitness #workout"
              placeholderTextColor={Colors.textMuted}
              value={hashtags}
              onChangeText={setHashtags}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hashtagSuggestions}
            >
              {HASHTAG_SUGGESTIONS.map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[styles.hashtagChip, hashtags.includes(tag) && styles.hashtagChipActive]}
                  onPress={() => addHashtag(tag)}
                >
                  <Text style={[styles.hashtagChipText, hashtags.includes(tag) && styles.hashtagChipTextActive]}>
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.tipsCard}>
            <Ionicons name="bulb-outline" size={18} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.tipsTitle}>Post Ideas</Text>
              <Text style={styles.tipsText}>
                Share your workout results, ask for form advice, celebrate milestones, or motivate the community!
              </Text>
            </View>
          </View>
        </ScrollView>

        <View style={[styles.charCount, { paddingBottom: insets.bottom + Spacing.sm }]}>
          <Text style={[styles.charCountText, caption.length > 500 && { color: Colors.error }]}>
            {caption.length}/500
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  cancelText: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.md, color: Colors.textSecondary },
  headerTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.text },
  postBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    minWidth: 70,
    alignItems: "center",
  },
  postBtnDisabled: { opacity: 0.4 },
  postBtnText: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.sm, color: Colors.background },

  scrollContent: { paddingBottom: Spacing["3xl"] },

  captionInput: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.md,
    color: Colors.text,
    lineHeight: 24,
    minHeight: 160,
    marginBottom: Spacing.xl,
  },

  hashtagSection: { marginBottom: Spacing.xl },
  hashtagLabel: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.xxs,
    color: Colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: Spacing.sm,
  },
  hashtagInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.primary,
    marginBottom: Spacing.md,
  },
  hashtagSuggestions: { gap: Spacing.sm },
  hashtagChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  hashtagChipActive: { borderColor: Colors.primary, backgroundColor: `${Colors.primary}15` },
  hashtagChipText: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textSecondary },
  hashtagChipTextActive: { color: Colors.primary },

  tipsCard: {
    flexDirection: "row",
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tipsTitle: { fontFamily: Fonts.body.semiBold, fontSize: FontSizes.sm, color: Colors.text, marginBottom: 4 },
  tipsText: { fontFamily: Fonts.body.regular, fontSize: FontSizes.xs, color: Colors.textSecondary, lineHeight: 18 },

  charCount: { alignItems: "flex-end", paddingTop: Spacing.sm },
  charCountText: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textMuted },
});
