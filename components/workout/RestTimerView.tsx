import { Colors, Spacing } from "@/constants/theme";
import { Exercise } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { EdgeInsets } from "react-native-safe-area-context";
import { styles } from "@/constants/sessionStyles";

interface RestTimerViewProps {
  insets: EdgeInsets;
  handleClose: () => void;
  formatTime: (s: number) => string;
  elapsedSeconds: number;
  restSeconds: number;
  setRestSeconds: React.Dispatch<React.SetStateAction<number>>;
  nextExercise: Exercise | null;
  exerciseGifs: Record<string, string>;
  skipRest: () => void;
}

export default function RestTimerView({
  insets,
  handleClose,
  formatTime,
  elapsedSeconds,
  restSeconds,
  setRestSeconds,
  nextExercise,
  exerciseGifs,
  skipRest,
}: RestTimerViewProps) {
  return (
    <View style={[styles.screen, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.sessionHeader}>
        <TouchableOpacity onPress={handleClose}>
          <Ionicons name="close" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.timerText}>{formatTime(elapsedSeconds)}</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.restContent}>
        <Text style={styles.restLabel}>RESTING</Text>
        <View style={styles.timerCircle}>
          <Text style={styles.timerBig}>{formatTime(restSeconds)}</Text>
        </View>

        <View style={styles.timeAdjust}>
          <TouchableOpacity style={styles.timeBtn} onPress={() => setRestSeconds(Math.max(0, restSeconds - 15))}>
            <Text style={styles.timeBtnText}>-15s</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.timeBtn} onPress={() => setRestSeconds(restSeconds + 30)}>
            <Text style={styles.timeBtnText}>+30s</Text>
          </TouchableOpacity>
        </View>

        {nextExercise && (
          <View style={styles.upNextCard}>
            <Text style={styles.upNextLabel}>UP NEXT</Text>
            <Text style={styles.upNextName}>{nextExercise.name}</Text>
            <View style={styles.upNextStats}>
              <Text style={styles.upNextStat}>SETS {nextExercise.sets}</Text>
              <Text style={styles.upNextStat}>REPS {nextExercise.reps}</Text>
            </View>
            {exerciseGifs[nextExercise.name] && (
              <View style={styles.upNextGifWrapper}>
                <Image
                  source={{ uri: exerciseGifs[nextExercise.name] }}
                  style={[styles.upNextGif, { mixBlendMode: "multiply" } as never]}
                  resizeMode="contain"
                />
              </View>
            )}
          </View>
        )}

        <TouchableOpacity style={styles.skipRestButton} onPress={skipRest}>
          <Text style={styles.skipRestText}>SKIP REST</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
