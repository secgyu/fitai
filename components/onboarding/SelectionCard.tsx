import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface SelectionCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  selected: boolean;
  onPress: () => void;
  rightElement?: React.ReactNode;
}

export default function SelectionCard({ icon, title, subtitle, selected, onPress, rightElement }: SelectionCardProps) {
  return (
    <TouchableOpacity style={[styles.card, selected && styles.cardSelected]} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.iconBox, selected && styles.iconBoxSelected]}>
        <Ionicons name={icon} size={24} color={selected ? Colors.background : Colors.primary} />
      </View>
      <View style={styles.textSection}>
        <Text style={[styles.title, selected && styles.titleSelected]}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      {selected ? (
        <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
      ) : rightElement ? (
        rightElement
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  cardSelected: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}08`,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  iconBoxSelected: {
    backgroundColor: Colors.primary,
  },
  textSection: {
    flex: 1,
  },
  title: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    marginBottom: 2,
  },
  titleSelected: {
    color: Colors.text,
  },
  subtitle: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
});
