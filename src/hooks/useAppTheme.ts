import { useMemo } from "react";

import { useThemeStore } from "@/store/themeStore";

// Radius/spacing scale shared across the app so components stop inventing
// their own magic numbers. Kept alongside colors since both are consumed via
// the same `useAppTheme()` hook everywhere.
export const radius = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  pill: 999,
};

export const customerRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export type AppAppearance = "standard" | "customer";

function buildPalette(isDark: boolean, appearance: AppAppearance) {
  const isCustomer = appearance === "customer";

  return {
    // Solid, self-contained semantic colors. Each pairs safely with white
    // text (>= 4.5:1) so they're safe to use as button/badge fills in
    // either theme without a separate light/dark value.
    primary: isCustomer
      ? isDark
        ? "#78563B"
        : "#3D3026"
      : "#4F46E5",
    secondary: isCustomer ? (isDark ? "#C3A17F" : "#855F3F") : "#C2410C",
    success: "#15803D",
    warning: "#B45309",
    error: "#DC2626",
    white: "#FFFFFF",

    // Muted tint + matching readable text, tuned per-theme so badges stay
    // legible against both a light and a near-black canvas.
    primaryMuted: isDark
      ? isCustomer ? "#382B22" : "#242A52"
      : isCustomer ? "#EEE5DA" : "#EEF0FF",
    primaryMutedText: isDark
      ? isCustomer ? "#E1C5A5" : "#A5B4FC"
      : isCustomer ? "#5A4030" : "#4338CA",
    secondaryMuted: isDark ? "#3A2415" : "#FFEDD5",
    secondaryMutedText: isDark ? "#FDBA74" : "#C2410C",
    successMuted: isDark ? "#132A1D" : "#DCFCE7",
    successMutedText: isDark ? "#4ADE80" : "#15803D",
    warningMuted: isDark ? "#2E2210" : "#FEF3C7",
    warningMutedText: isDark ? "#FBBF24" : "#B45309",
    errorMuted: isDark ? "#3B1414" : "#FEE2E2",
    errorMutedText: isDark ? "#F87171" : "#DC2626",

    // Surfaces / text — the pair that actually differs meaningfully
    // between light and dark mode.
    background: isDark
      ? isCustomer ? "#171411" : "#0B0F1E"
      : isCustomer ? "#F7F4EE" : "#F7F8FC",
    surface: isDark ? isCustomer ? "#211D18" : "#141A2E" : isCustomer ? "#FFFEFC" : "#FFFFFF",
    card: isDark ? isCustomer ? "#28231D" : "#171F38" : isCustomer ? "#FFFEFC" : "#FFFFFF",
    border: isDark ? isCustomer ? "#41372D" : "#2A3350" : isCustomer ? "#E7DED2" : "#E6E8F0",
    textPrimary: isDark
      ? isCustomer ? "#F4EFE7" : "#F5F6FA"
      : isCustomer ? "#29241F" : "#12142B",
    textSecondary: isDark ? isCustomer ? "#B9AA98" : "#A6ADC7" : isCustomer ? "#746C63" : "#6B7089",

    chip: isDark ? isCustomer ? "#302A24" : "#1B2238" : isCustomer ? "#F0EBE4" : "#F1F3F9",
    chipText: isDark ? isCustomer ? "#D6C9B9" : "#C7CCE3" : isCustomer ? "#4E473E" : "#3D4260",

    shadow: isDark
      ? "rgba(0, 0, 0, 0.45)"
      : isCustomer ? "rgba(42, 33, 22, 0.06)" : "rgba(18, 20, 43, 0.08)",
  };
}

export function useAppTheme(appearance: AppAppearance = "standard") {
  const { isDark, mode, toggleTheme, setTheme } = useThemeStore();

  const colors = useMemo(
    () => buildPalette(isDark, appearance),
    [appearance, isDark],
  );

  return { colors, isDark, mode, toggleTheme, setTheme };
}
