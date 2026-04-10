import { Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

interface SplashScreenProps {
  onFinish: () => void;
}

const SPLASH_MESSAGES = [
  "CALIBRATING BIOMETRIC NEURAL NODES FOR\nPEAK PERFORMANCE DELIVERY",
  "SYNCING AI WORKOUT ENGINE\nWITH YOUR FITNESS PROFILE",
  "INITIALIZING PERSONALIZED\nTRAINING ALGORITHMS",
];

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  const progress = useRef(new Animated.Value(0)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;
  const [percentage, setPercentage] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    Animated.timing(fadeIn, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    Animated.timing(progress, {
      toValue: 1,
      duration: 2500,
      useNativeDriver: false,
    }).start(() => {
      onFinish();
    });

    const listener = progress.addListener(({ value }) => {
      const pct = Math.round(value * 100);
      setPercentage(pct);
      if (pct > 66) setMessageIndex(2);
      else if (pct > 33) setMessageIndex(1);
    });

    return () => progress.removeListener(listener);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <Animated.View style={[styles.container, { opacity: fadeIn }]}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <View style={styles.hexagon}>
            <Ionicons name="barbell-outline" size={40} color={Colors.background} />
          </View>
        </View>

        <Text style={styles.title}>FITAI</Text>
        <Text style={styles.subtitle}>TRAIN SMARTER WITH AI</Text>
      </View>

      <View style={styles.bottom}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>INITIALIZING SYSTEM</Text>
          <Text style={styles.progressPercent}>{percentage}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
        </View>
        <Text style={styles.progressMessage}>{SPLASH_MESSAGES[messageIndex]}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "space-between",
    paddingVertical: Spacing["4xl"],
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  logoContainer: {
    marginBottom: Spacing.xl,
  },
  hexagon: {
    width: 80,
    height: 80,
    backgroundColor: Colors.primary,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    transform: [{ rotate: "0deg" }],
  },
  title: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes["5xl"],
    color: Colors.text,
    letterSpacing: 6,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontFamily: Fonts.body.light,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    letterSpacing: 4,
  },
  bottom: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  progressLabel: {
    fontFamily: Fonts.body.semiBold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 2,
  },
  progressPercent: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes.md,
    color: Colors.primary,
  },
  progressTrack: {
    height: 3,
    backgroundColor: Colors.border,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  progressMessage: {
    fontFamily: Fonts.body.light,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    textAlign: "center",
    marginTop: Spacing.lg,
    letterSpacing: 1,
    lineHeight: 18,
    textTransform: "uppercase",
  },
});
