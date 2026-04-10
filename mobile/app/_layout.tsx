import { AlertProvider } from "@/components/CustomAlert";
import CustomSplash from "@/components/SplashScreen";
import { Colors } from "@/constants/theme";
import { BookmarkProvider } from "@/lib/bookmarks";
import { auth, db } from "@/lib/firebase";
import {
  Lexend_400Regular,
  Lexend_500Medium,
  Lexend_600SemiBold,
  Lexend_700Bold,
  useFonts,
} from "@expo-google-fonts/lexend";
import {
  Manrope_300Light,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from "@expo-google-fonts/manrope";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);
  const router = useRouter();
  const segments = useSegments();

  const [fontsLoaded] = useFonts({
    Lexend_400Regular,
    Lexend_500Medium,
    Lexend_600SemiBold,
    Lexend_700Bold,
    Manrope_300Light,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  useEffect(() => {
    let isFirstAuthEvent = true;
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const snap = await getDoc(doc(db, "users", firebaseUser.uid));
        const data = snap.data();
        const done = !!(data?.fitnessLevel && data?.goal && data?.env);

        if (isFirstAuthEvent && !done) {
          isFirstAuthEvent = false;
          await signOut(auth);
          return;
        }

        setUser(firebaseUser);
        setOnboardingDone(done);
      } else {
        setUser(null);
        setOnboardingDone(null);
      }
      isFirstAuthEvent = false;
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || showSplash) return;

    const inAuthGroup = segments[0] === "(auth)";
    const inOnboarding = segments[0] === "(onboarding)";

    if (!user) {
      if (!inAuthGroup) router.replace("/(auth)/welcome");
    } else if (!onboardingDone) {
      if (!inOnboarding) router.replace("/(onboarding)/goal");
    } else {
      if (inAuthGroup || inOnboarding) router.replace("/(tabs)");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authReady, onboardingDone, segments, showSplash]);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  if (showSplash) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <CustomSplash onFinish={handleSplashFinish} />
      </View>
    );
  }

  return (
    <BookmarkProvider>
      <AlertProvider>
        <View style={styles.container}>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.background },
              animation: "fade",
            }}
          >
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(onboarding)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="workout/session" options={{ animation: "slide_from_bottom", gestureEnabled: false }} />
            <Stack.Screen name="workout/detail" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="record/progress" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="workout/exercise-detail" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="profile/edit" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="profile/settings" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="profile/follow-list" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="profile/workout-history" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="profile/user" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="profile/privacy" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="profile/terms" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="social/search" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="social/create-post" options={{ animation: "slide_from_bottom" }} />
            <Stack.Screen name="social/post-detail" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="social/ai-chat" options={{ animation: "slide_from_bottom" }} />
            <Stack.Screen name="social/create-routine" options={{ animation: "slide_from_bottom" }} />
            <Stack.Screen name="social/notifications" options={{ animation: "slide_from_right" }} />
          </Stack>
        </View>
      </AlertProvider>
    </BookmarkProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
