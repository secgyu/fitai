import { View, Text, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, FontSizes, Spacing } from '@/constants/theme';
import Button from '@/components/ui/Button';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* 배경 초록 글로우 */}
      <LinearGradient
        colors={['rgba(0,229,160,0.15)', 'rgba(0,229,160,0.05)', 'transparent']}
        style={styles.glowTop}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      {/* 사람 실루엣 이미지 */}
      <View style={styles.silhouetteArea}>
        <Image
          source={require('@/assets/images/fitness-silhouette.png')}
          style={styles.silhouetteImage}
          resizeMode="contain"
        />
        <LinearGradient
          colors={['transparent', Colors.background]}
          style={styles.silhouetteFade}
          start={{ x: 0.5, y: 0.6 }}
          end={{ x: 0.5, y: 1 }}
        />
      </View>

      {/* 로고 */}
      <View style={styles.logoSection}>
        <View style={styles.hexagon}>
          <Ionicons name="barbell-outline" size={36} color={Colors.background} />
        </View>
        <Text style={styles.logoText}>FitAI</Text>
      </View>

      {/* 히어로 텍스트 */}
      <View style={styles.heroSection}>
        <Text style={styles.heroTitle}>
          Train Smarter,{'\n'}
          <Text style={styles.heroAccent}>Not Harder.</Text>
        </Text>
        <Text style={styles.heroSubtitle}>
          AI-powered workout routines personalized{'\n'}just for you.
        </Text>
      </View>

      {/* 버튼 */}
      <View style={[styles.buttonSection, { paddingBottom: insets.bottom + Spacing.lg }]}>
        <Button
          title="Get Started"
          onPress={() => router.push('/(auth)/register')}
          variant="primary"
        />
        <Button
          title="I already have an account"
          onPress={() => router.push('/(auth)/login')}
          variant="secondary"
          style={{ marginTop: Spacing.md }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  glowTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '55%',
  },
  silhouetteArea: {
    position: 'absolute',
    top: -40,
    left: 0,
    right: 0,
    height: '50%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  silhouetteImage: {
    width: '85%',
    height: '110%',
    opacity: 0.3,
    marginBottom: -20,
  },
  silhouetteFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '35%',
  },
  logoSection: {
    alignItems: 'center',
    paddingTop: 140,
    zIndex: 1,
  },
  hexagon: {
    width: 72,
    height: 72,
    backgroundColor: Colors.primary,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  logoText: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes['2xl'],
    color: Colors.text,
    letterSpacing: 2,
  },
  heroSection: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    zIndex: 1,
  },
  heroTitle: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes['4xl'],
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 44,
    marginBottom: Spacing.md,
  },
  heroAccent: {
    color: Colors.primary,
    fontStyle: 'italic',
  },
  heroSubtitle: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  buttonSection: {
    paddingHorizontal: Spacing.xl,
    zIndex: 1,
  },
});
