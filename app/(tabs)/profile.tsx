import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Colors, Fonts, FontSizes, Spacing } from '@/constants/theme';
import Button from '@/components/ui/Button';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut(auth);
    router.replace('/(auth)/welcome');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.md }]}>
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.subtitle}>{auth.currentUser?.displayName ?? 'User'}</Text>
      <Text style={styles.email}>{auth.currentUser?.email}</Text>
      <View style={styles.signOutSection}>
        <Button title="Sign Out" onPress={handleSignOut} variant="outlined" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.xl,
  },
  title: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes['3xl'],
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.lg,
    color: Colors.textSecondary,
  },
  email: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
  signOutSection: {
    marginTop: Spacing['2xl'],
  },
});
