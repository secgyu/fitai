import { Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const LAST_UPDATED = "April 9, 2026";

export default function PrivacyPolicyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.updated}>Last updated: {LAST_UPDATED}</Text>

        <Text style={styles.body}>
          FitAI (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is committed to protecting your privacy. This
          Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile
          application.
        </Text>

        <Text style={styles.sectionTitle}>1. Information We Collect</Text>
        <Text style={styles.body}>
          We collect information that you provide directly to us when you create an account and use FitAI:
        </Text>
        <Text style={styles.bullet}>
          • <Text style={styles.bold}>Account Information:</Text> Name, email address, and password when you register.
        </Text>
        <Text style={styles.bullet}>
          • <Text style={styles.bold}>Profile Data:</Text> Age, height, weight, fitness level, fitness goals, preferred
          training environment, and session duration preferences.
        </Text>
        <Text style={styles.bullet}>
          • <Text style={styles.bold}>Workout Data:</Text> Exercise logs, sets, reps, weights, session duration, and
          workout history.
        </Text>
        <Text style={styles.bullet}>
          • <Text style={styles.bold}>Body Records:</Text> Body weight entries tracked over time for progress analytics.
        </Text>
        <Text style={styles.bullet}>
          • <Text style={styles.bold}>Device Information:</Text> Device type, operating system, and app version for
          technical support.
        </Text>

        <Text style={styles.sectionTitle}>2. How We Use Your Information</Text>
        <Text style={styles.body}>We use the information we collect to:</Text>
        <Text style={styles.bullet}>
          • Generate personalized AI-powered workout routines tailored to your goals and fitness level.
        </Text>
        <Text style={styles.bullet}>
          • Track your workout progress and display analytics (charts, streaks, personal records).
        </Text>
        <Text style={styles.bullet}>• Maintain and improve the functionality of the app.</Text>
        <Text style={styles.bullet}>• Authenticate your account and ensure security.</Text>
        <Text style={styles.bullet}>• Provide customer support and respond to inquiries.</Text>

        <Text style={styles.sectionTitle}>3. Third-Party Services</Text>
        <Text style={styles.body}>FitAI integrates with the following third-party services:</Text>
        <Text style={styles.bullet}>
          • <Text style={styles.bold}>Firebase (Google):</Text> Authentication, database storage (Firestore), and
          analytics.
        </Text>
        <Text style={styles.bullet}>
          • <Text style={styles.bold}>OpenAI API:</Text> AI-powered workout routine generation. Your fitness profile
          data (goals, level, equipment) is sent to generate personalized routines. No personally identifiable
          information (name, email) is shared.
        </Text>
        <Text style={styles.bullet}>
          • <Text style={styles.bold}>ExerciseDB (RapidAPI):</Text> Exercise database for images and instructions. No
          personal data is shared.
        </Text>

        <Text style={styles.sectionTitle}>4. Data Storage & Security</Text>
        <Text style={styles.body}>
          Your data is stored securely on Firebase Cloud Firestore servers. We implement industry-standard security
          measures including encrypted connections (HTTPS/TLS), Firebase Authentication tokens, and secure API key
          management. However, no method of transmission over the internet is 100% secure.
        </Text>

        <Text style={styles.sectionTitle}>5. Data Retention</Text>
        <Text style={styles.body}>
          We retain your personal data for as long as your account is active. You may request deletion of your account
          and all associated data at any time through the Settings screen. Upon account deletion, all personal data will
          be permanently removed within 30 days.
        </Text>

        <Text style={styles.sectionTitle}>6. Your Rights</Text>
        <Text style={styles.body}>You have the right to:</Text>
        <Text style={styles.bullet}>• Access the personal data we hold about you.</Text>
        <Text style={styles.bullet}>• Request correction of inaccurate data.</Text>
        <Text style={styles.bullet}>• Request deletion of your account and data.</Text>
        <Text style={styles.bullet}>• Withdraw consent for data processing at any time.</Text>

        <Text style={styles.sectionTitle}>7. Children&apos;s Privacy</Text>
        <Text style={styles.body}>
          FitAI is not intended for children under the age of 13. We do not knowingly collect personal information from
          children under 13. If we discover that a child under 13 has provided us with personal data, we will delete it
          immediately.
        </Text>

        <Text style={styles.sectionTitle}>8. Changes to This Policy</Text>
        <Text style={styles.body}>
          We may update this Privacy Policy from time to time. We will notify you of any material changes by updating
          the &quot;Last updated&quot; date at the top of this page. Your continued use of FitAI after changes
          constitutes acceptance of the updated policy.
        </Text>

        <Text style={styles.sectionTitle}>9. Contact Us</Text>
        <Text style={styles.body}>
          If you have any questions or concerns about this Privacy Policy, please contact us at:
        </Text>
        <Text style={styles.bullet}>• Email: support@fitai.app</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.lg },
  headerTitle: { fontFamily: Fonts.heading.semiBold, fontSize: FontSizes.lg, color: Colors.text },
  scrollContent: { paddingBottom: Spacing["3xl"] },
  updated: { fontFamily: Fonts.body.medium, fontSize: FontSizes.xs, color: Colors.textMuted, marginBottom: Spacing.lg },
  sectionTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  body: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.sm,
  },
  bullet: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: 6,
    paddingLeft: Spacing.sm,
  },
  bold: { fontFamily: Fonts.body.semiBold, color: Colors.text },
});
