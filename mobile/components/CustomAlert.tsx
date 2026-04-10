import { BorderRadius, Colors, Fonts, FontSizes, Spacing } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { createContext, ReactNode, useCallback, useContext, useState } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface AlertButton {
  text: string;
  style?: "default" | "cancel" | "destructive";
  onPress?: () => void;
}

interface AlertConfig {
  title: string;
  message?: string;
  buttons: AlertButton[];
}

interface AlertContextType {
  showAlert: (title: string, message?: string, buttons?: AlertButton[]) => void;
}

const AlertContext = createContext<AlertContextType>({ showAlert: () => {} });

export function AlertProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<AlertConfig | null>(null);

  const showAlert = useCallback((title: string, message?: string, buttons?: AlertButton[]) => {
    setConfig({
      title,
      message,
      buttons: buttons || [{ text: "OK" }],
    });
  }, []);

  const handlePress = (button: AlertButton) => {
    setConfig(null);
    button.onPress?.();
  };

  const dismiss = () => setConfig(null);

  const isMenu = (config?.buttons.length ?? 0) > 2;

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      <Modal visible={!!config} transparent animationType="fade" onRequestClose={dismiss}>
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={dismiss}>
          <TouchableOpacity activeOpacity={1} style={isMenu ? styles.menuCard : styles.card}>
            <Text style={[styles.title, isMenu && styles.menuTitle]}>{config?.title}</Text>
            {config?.message ? <Text style={styles.message}>{config.message}</Text> : null}

            {isMenu ? (
              <View style={styles.menuList}>
                {config?.buttons
                  .filter((b) => b.style !== "cancel")
                  .map((btn, i) => {
                    const isDestructive = btn.style === "destructive";
                    return (
                      <TouchableOpacity
                        key={i}
                        style={styles.menuItem}
                        onPress={() => handlePress(btn)}
                        activeOpacity={0.6}
                      >
                        <Text style={[styles.menuItemText, isDestructive && styles.destructiveText]}>{btn.text}</Text>
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color={isDestructive ? Colors.error : Colors.textMuted}
                        />
                      </TouchableOpacity>
                    );
                  })}
                <TouchableOpacity style={styles.menuCancelBtn} onPress={dismiss} activeOpacity={0.8}>
                  <Text style={styles.menuCancelText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.buttonRow}>
                {config?.buttons.map((btn, i) => {
                  const isCancel = btn.style === "cancel";
                  const isDestructive = btn.style === "destructive";
                  return (
                    <TouchableOpacity
                      key={i}
                      style={[
                        styles.button,
                        isCancel && styles.cancelButton,
                        isDestructive && styles.destructiveButton,
                        !isCancel && !isDestructive && styles.defaultButton,
                        config!.buttons.length === 1 && { flex: 1 },
                      ]}
                      onPress={() => handlePress(btn)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.buttonText,
                          isCancel && styles.cancelText,
                          isDestructive && styles.destructiveText,
                          !isCancel && !isDestructive && styles.defaultText,
                        ]}
                      >
                        {btn.text}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </AlertContext.Provider>
  );
}

export const useAlert = () => useContext(AlertContext);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing["3xl"],
  },
  card: {
    width: "100%",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    alignSelf: "center",
    marginBottom: "auto",
    marginTop: "auto",
  },
  menuCard: {
    width: "100%",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: {
    fontFamily: Fonts.heading.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  menuTitle: {
    paddingTop: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.md,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    fontFamily: Fonts.body.semiBold,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  message: {
    fontFamily: Fonts.body.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  buttonRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  button: {
    flex: 1,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  defaultButton: {
    backgroundColor: Colors.primary,
  },
  cancelButton: {
    backgroundColor: Colors.surfaceLight,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  destructiveButton: {
    backgroundColor: `${Colors.error}15`,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  buttonText: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.sm,
  },
  defaultText: { color: Colors.background },
  cancelText: { color: Colors.textSecondary },
  destructiveText: { color: Colors.error },
  menuList: {
    paddingBottom: Spacing.sm,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  menuItemText: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  menuCancelBtn: {
    marginTop: Spacing.sm,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
  },
  menuCancelText: {
    fontFamily: Fonts.heading.semiBold,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
});
