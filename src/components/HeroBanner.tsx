import { memo } from "react";
import {
    GestureResponderEvent,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { radius, useAppTheme } from "@/hooks/useAppTheme";

type HeroBannerProps = {
  headline?: string;
  subtitle?: string;
  buttonLabel?: string;
  onPressButton?: (event: GestureResponderEvent) => void;
};

export const HeroBanner = memo(function HeroBanner({
  headline = "New Season",
  subtitle = "Elevate your lifestyle with curated essentials.",
  buttonLabel = "Shop Collection",
  onPressButton,
}: HeroBannerProps) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.primary }]}>
      <View style={styles.textBlock}>
        <Text style={[styles.headline, { color: colors.white }]}>
          {headline}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <TouchableOpacity
        style={[styles.button, { backgroundColor: colors.white }]}
        onPress={onPressButton}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={buttonLabel}
      >
        <Text style={[styles.buttonText, { color: colors.primary }]}>
          {buttonLabel}
        </Text>
      </TouchableOpacity>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.xl,
    padding: 24,
    marginBottom: 24,
    shadowColor: "#000000",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 5,
  },
  textBlock: {
    marginBottom: 18,
  },
  headline: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: "rgba(255, 255, 255, 0.85)",
  },
  button: {
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 22,
    alignSelf: "flex-start",
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "800",
  },
});
