import { useRouter } from "expo-router";
import { ReactNode, useEffect } from "react";
import { ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppTheme } from "@/hooks/useAppTheme";
import { useCustomerSession } from "@/hooks/useCustomerSession";

type CustomerAuthGateProps = {
  children: ReactNode;
};

export function CustomerAuthGate({ children }: CustomerAuthGateProps) {
  const router = useRouter();
  const { user, loading } = useCustomerSession();
  const { colors } = useAppTheme("customer");

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/sign-in");
    }
  }, [loading, router, user]);

  if (loading || !user) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return children;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
