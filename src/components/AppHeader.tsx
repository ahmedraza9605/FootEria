import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Fonts } from "@/constants/theme";
import { BrandWordmark } from "@/components/BrandWordmark";
import {
  AppAppearance,
  customerRadius,
  radius,
  spacing,
  useAppTheme,
} from "@/hooks/useAppTheme";

const ICON_SIZE = 22;

export type HeaderAction = {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  onPress: () => void;
  accessibilityLabel: string;
  badge?: number;
};

type AppHeaderProps = {
  title: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  actions?: HeaderAction[];
  appearance?: AppAppearance;
  brand?: boolean;
  // "left" gives the title a brand/logo treatment flush with the screen's
  // content margin — used on the Home screen only. Every other screen omits
  // this and keeps the original centered title.
  titleAlign?: "left" | "center";
};

export function AppHeader({
  title,
  showBackButton,
  onBackPress,
  actions,
  brand = false,
  titleAlign = "center",
  appearance = "standard",
}: AppHeaderProps) {
  const { colors } = useAppTheme(appearance);
  const isLeftAligned = titleAlign === "left" && !showBackButton;

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        {
          backgroundColor:
            appearance === "customer" ? colors.background : colors.surface,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={styles.container}>
        {showBackButton ? (
          <View style={styles.leftContainer}>
            <TouchableOpacity
              onPress={onBackPress}
              style={[
                styles.iconButton,
                appearance === "customer" && styles.customerIconButton,
                { backgroundColor: colors.chip },
              ]}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="chevron-back" size={ICON_SIZE} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
        ) : isLeftAligned ? null : (
          <View style={styles.leftContainer} />
        )}

        {brand ? (
          <BrandWordmark />
        ) : (
          <Text
            style={[
              styles.title,
              isLeftAligned && styles.titleLeft,
              appearance === "customer" && styles.customerTitle,
              { color: colors.textPrimary },
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
        )}

        <View style={styles.rightContainer}>
          {actions?.map((action) => (
            <TouchableOpacity
              key={action.accessibilityLabel}
              onPress={action.onPress}
              style={[
                styles.iconButton,
                appearance === "customer" && styles.customerIconButton,
                { backgroundColor: colors.chip },
              ]}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={action.accessibilityLabel}
            >
              <Ionicons name={action.icon} size={ICON_SIZE} color={colors.textPrimary} />
              {action.badge ? (
                <View style={[styles.badge, { backgroundColor: colors.error, borderColor: colors.surface }]}>
                  <Text style={styles.badgeText}>
                    {action.badge > 9 ? "9+" : action.badge}
                  </Text>
                </View>
              ) : null}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: 8,
  },
  leftContainer: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 40,
    gap: 8,
  },
  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 40,
    justifyContent: "flex-end",
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
    flex: 1,
  },
  titleLeft: {
    textAlign: "left",
  },
  customerTitle: {
    fontFamily: Fonts.serif,
    fontSize: 19,
    fontWeight: "600",
    letterSpacing: -0.15,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  customerIconButton: {
    borderRadius: customerRadius.md,
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 3,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
});
