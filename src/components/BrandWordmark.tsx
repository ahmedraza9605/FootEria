import { StyleSheet, Text } from "react-native";

import { Fonts } from "@/constants/theme";
import { useAppTheme } from "@/hooks/useAppTheme";

type BrandWordmarkProps = {
  size?: "small" | "large";
};

export function BrandWordmark({ size = "small" }: BrandWordmarkProps) {
  const { colors } = useAppTheme("customer");

  return (
    <Text
      accessibilityLabel="FootEria"
      style={[
        styles.wordmark,
        size === "large" && styles.large,
        { color: colors.textPrimary },
      ]}
    >
      Foot<Text style={[styles.italic, { color: colors.secondary }]}>Eria</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  wordmark: {
    fontFamily: Fonts.serif,
    fontSize: 24,
    fontWeight: "600",
    letterSpacing: -0.5,
  },
  large: {
    fontSize: 32,
    letterSpacing: -0.8,
  },
  italic: {
    fontStyle: "italic",
  },
});
