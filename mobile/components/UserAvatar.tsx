import { Colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

interface UserAvatarProps {
  photoURL?: string | null;
  size?: number;
  onPress?: () => void;
  borderColor?: string;
  showBorder?: boolean;
}

export default function UserAvatar({
  photoURL,
  size = 40,
  onPress,
  borderColor = Colors.primary,
  showBorder = false,
}: UserAvatarProps) {
  const borderWidth = showBorder ? 3 : 1;
  const innerSize = size - borderWidth * 2;
  const iconSize = Math.max(14, Math.round(size * 0.4));

  const content = (
    <View
      style={[
        styles.ring,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth,
          borderColor: showBorder ? borderColor : Colors.border,
        },
      ]}
    >
      {photoURL ? (
        <Image
          source={{ uri: photoURL }}
          style={{ width: innerSize, height: innerSize, borderRadius: innerSize / 2 }}
        />
      ) : (
        <View style={[styles.placeholder, { width: innerSize, height: innerSize, borderRadius: innerSize / 2 }]}>
          <Ionicons name="person" size={iconSize} color={Colors.textMuted} />
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  ring: { justifyContent: "center", alignItems: "center", overflow: "hidden" },
  placeholder: { backgroundColor: Colors.surface, justifyContent: "center", alignItems: "center" },
});
