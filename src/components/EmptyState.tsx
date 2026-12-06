import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  AppAppearance,
  customerRadius,
  radius,
  useAppTheme,
} from "@/hooks/useAppTheme";

type EmptyStateProps = {
  title: string;
  message: string;
  icon?: React.ComponentProps<typeof Ionicons>["name"];
  appearance?: AppAppearance;
};

export const EmptyState = memo(function EmptyState({
  title,
  message,
  icon = "file-tray-outline",
  appearance = "standard",
}: EmptyStateProps) {
  const { colors } = useAppTheme(appearance);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconCircle,
          appearance === "customer" && styles.customerIconCircle,
          { backgroundColor: colors.primaryMuted },
        ]}
      >
        <Ionicons name={icon} size={30} color={colors.primaryMutedText} />
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>
        {message}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    padding: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  customerIconCircle: {
    borderRadius: customerRadius.md,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 6,
  },
  message: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
});
