import { Redirect, Stack, usePathname } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppTheme } from "@/hooks/useAppTheme";
import { useAdminSession } from "@/hooks/useAdminSession";

export default function AdminLayout() {
  const pathname = usePathname();
  const { user, isAdmin, loading } = useAdminSession();
  const { colors } = useAppTheme();
  const isLoginRoute = pathname.endsWith("/admin/login");

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (isLoginRoute) {
    if (user && isAdmin) {
      return <Redirect href="/admin/products" />;
    }
    return <Stack screenOptions={{ headerShown: false }} />;
  }

  if (!user || !isAdmin) {
    return <Redirect href="/admin/login" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
