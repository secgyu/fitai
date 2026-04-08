import { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { Colors, Fonts, FontSizes, Spacing } from '@/constants/theme';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

type PasswordStrength = 'weak' | 'fair' | 'good' | 'strong';

function getPasswordStrength(password: string): { level: PasswordStrength; score: number } {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { level: 'weak', score: 0.25 };
  if (score === 2) return { level: 'fair', score: 0.5 };
  if (score === 3) return { level: 'good', score: 0.75 };
  return { level: 'strong', score: 1 };
}

const strengthColors: Record<PasswordStrength, string> = {
  weak: '#FF4D4D',
  fair: '#FFBD5B',
  good: '#00E5A0',
  strong: '#00E5A0',
};

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; password?: string }>({});

  const passwordStrength = useMemo(() => getPasswordStrength(password), [password]);

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!fullName.trim()) newErrors.fullName = 'Name is required';
    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Invalid email format';
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 8) newErrors.password = 'Min. 8 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: fullName.trim() });

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: fullName.trim(),
        photoURL: null,
        fitnessLevel: null,
        goal: null,
        env: null,
        equipment: [],
        age: null,
        height: null,
        weight: null,
        isAdmin: false,
        currentStreak: 0,
        longestStreak: 0,
        lastWorkoutDate: null,
        totalWorkouts: 0,
        followerCount: 0,
        followingCount: 0,
        createdAt: serverTimestamp(),
      });

      router.replace('/(tabs)');
    } catch (error: any) {
      const code = error?.code;
      if (code === 'auth/email-already-in-use') {
        Alert.alert('Account Exists', 'An account with this email already exists.');
      } else if (code === 'auth/weak-password') {
        Alert.alert('Weak Password', 'Password should be at least 8 characters.');
      } else {
        Alert.alert('Error', 'An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="arrow-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>FitAI</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.titleSection}>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>Start your AI fitness journey</Text>
          </View>

          <View style={styles.form}>
            <Input
              label="FULL NAME"
              placeholder="Jake Kim"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
              icon="person-outline"
              error={errors.fullName}
            />
            <Input
              label="EMAIL"
              placeholder="your@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              icon="mail-outline"
              error={errors.email}
            />
            <Input
              label="PASSWORD"
              placeholder="Min. 8 characters"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              icon="lock-closed-outline"
              error={errors.password}
            />

            {password.length > 0 && (
              <View style={styles.strengthContainer}>
                <View style={styles.strengthTrack}>
                  <View
                    style={[
                      styles.strengthBar,
                      {
                        width: `${passwordStrength.score * 100}%`,
                        backgroundColor: strengthColors[passwordStrength.level],
                      },
                    ]}
                  />
                </View>
                <View style={styles.strengthLabelRow}>
                  <Text
                    style={[
                      styles.strengthText,
                      { color: strengthColors[passwordStrength.level] },
                    ]}
                  >
                    {passwordStrength.level.toUpperCase()}
                  </Text>
                  {passwordStrength.level === 'strong' && (
                    <Ionicons name="checkmark" size={14} color={Colors.primary} />
                  )}
                </View>
              </View>
            )}

            <Button
              title="Create Account"
              onPress={handleRegister}
              loading={loading}
              style={{ marginTop: Spacing.xl }}
            />
          </View>

          <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.lg }]}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
              <Text style={styles.footerLink}>Log in</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.terms}>
            By signing up, you agree to our{'\n'}
            <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  headerTitle: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    letterSpacing: 1,
  },
  titleSection: {
    marginTop: Spacing.xl,
    marginBottom: Spacing['2xl'],
  },
  title: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes['3xl'],
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },
  form: {
    flex: 1,
  },
  strengthContainer: {
    marginTop: -Spacing.sm,
    marginBottom: Spacing.sm,
  },
  strengthTrack: {
    height: 3,
    backgroundColor: Colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  strengthBar: {
    height: '100%',
    borderRadius: 2,
  },
  strengthLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: Spacing.xs,
    gap: 4,
  },
  strengthText: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.xs,
    letterSpacing: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: Spacing['2xl'],
  },
  footerText: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  footerLink: {
    fontFamily: Fonts.body.bold,
    fontSize: FontSizes.sm,
    color: Colors.primary,
  },
  terms: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    paddingBottom: Spacing.lg,
  },
  termsLink: {
    textDecorationLine: 'underline',
    color: Colors.textSecondary,
  },
});
