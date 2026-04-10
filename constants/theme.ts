export const Colors = {
  primary: "#00E5A0",
  primaryDark: "#00C488",
  secondary: "#458366",
  tertiary: "#FFBD5B",
  background: "#0D0D0D",
  surface: "#1A1A1A",
  surfaceLight: "#242424",
  border: "#2A2A2A",
  borderLight: "#333333",
  text: "#FFFFFF",
  textSecondary: "#AAAAAA",
  textMuted: "#666666",
  error: "#FF4D4D",
  success: "#00E5A0",
  white: "#FFFFFF",
  black: "#000000",
  info: "#64B5F6",
  placeholder: "#808080",
  google: "#4285F4",
  apple: "#FF2D55",
  link: "#0A7EA4",
} as const;

export const Fonts = {
  heading: {
    bold: "Lexend_700Bold",
    semiBold: "Lexend_600SemiBold",
    medium: "Lexend_500Medium",
    regular: "Lexend_400Regular",
  },
  body: {
    bold: "Manrope_700Bold",
    semiBold: "Manrope_600SemiBold",
    medium: "Manrope_500Medium",
    regular: "Manrope_400Regular",
    light: "Manrope_300Light",
  },
} as const;

export const FontSizes = {
  micro: 9,
  xxs: 10,
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
  "5xl": 48,
  timer: 56,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 40,
  "3xl": 48,
  "4xl": 64,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;
