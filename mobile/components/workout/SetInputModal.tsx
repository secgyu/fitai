import { Colors } from "@/constants/theme";
import { SetLog } from "@/types/workout";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";
import { EdgeInsets } from "react-native-safe-area-context";
import { styles } from "@/constants/sessionStyles";

interface SetInputModalProps {
  visible: boolean;
  currentSetIndex: number;
  currentExerciseName: string;
  lastCompletedSet: SetLog | undefined;
  inputWeight: number;
  setInputWeight: React.Dispatch<React.SetStateAction<number>>;
  inputReps: number;
  setInputReps: React.Dispatch<React.SetStateAction<number>>;
  handleLogSet: () => void;
  onClose: () => void;
  insets: EdgeInsets;
}

export default function SetInputModal({
  visible,
  currentSetIndex,
  currentExerciseName,
  lastCompletedSet,
  inputWeight,
  setInputWeight,
  inputReps,
  setInputReps,
  handleLogSet,
  onClose,
  insets,
}: SetInputModalProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={[styles.modalOverlay, { paddingTop: insets.top }]}>
        <View style={styles.modalHandle} />
        <Text style={styles.modalTitle}>Set {currentSetIndex + 1}</Text>
        <Text style={styles.modalSubtitle}>{currentExerciseName}</Text>

        {lastCompletedSet && (
          <View style={styles.refBadge}>
            <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
            <Text style={styles.refText}>
              REF: LAST SET {lastCompletedSet.weight}KG X {lastCompletedSet.reps}
            </Text>
          </View>
        )}

        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>WEIGHT (KG)</Text>
          <View style={styles.inputRow}>
            <TouchableOpacity style={styles.inputBtn} onPress={() => setInputWeight(Math.max(0, inputWeight - 2.5))}>
              <Text style={styles.inputBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.inputValue}>{inputWeight}</Text>
            <TouchableOpacity style={styles.inputBtn} onPress={() => setInputWeight(inputWeight + 2.5)}>
              <Text style={styles.inputBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>REPS</Text>
          <View style={styles.inputRow}>
            <TouchableOpacity style={styles.inputBtn} onPress={() => setInputReps(Math.max(1, inputReps - 1))}>
              <Text style={styles.inputBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.inputValue}>{inputReps}</Text>
            <TouchableOpacity style={styles.inputBtn} onPress={() => setInputReps(inputReps + 1)}>
              <Text style={styles.inputBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.logSetButton} onPress={handleLogSet}>
          <Ionicons name="checkmark-circle" size={22} color={Colors.background} />
          <Text style={styles.logSetText}>LOG SET</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onClose} style={styles.skipSetButton}>
          <Text style={styles.skipSetText}>SKIP THIS SET</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}
