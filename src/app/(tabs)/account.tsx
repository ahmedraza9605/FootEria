import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { customerRadius, useAppTheme } from "@/hooks/useAppTheme";
import { useCustomerSession } from "@/hooks/useCustomerSession";
import {
  customerAuthErrorMessage,
  signOutCustomer,
} from "@/services/customerAuthService";
import { useCustomerOrders } from "@/hooks/useCustomerOrders";

type AccountSection = "overview" | "addresses" | "settings";

type AccountAction = {
  title: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  onPress: () => void;
};

export default function AccountScreen() {
  const router = useRouter();
  const { colors, isDark, setTheme } = useAppTheme("customer");
  const { user, profile, loading, error: profileError, refresh } =
    useCustomerSession();
  const { orders, error: ordersError } = useCustomerOrders(user?.uid ?? null);
  const [section, setSection] = useState<AccountSection>("overview");
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/sign-in");
    }
  }, [loading, router, user]);

  const recentOrder = useMemo(
    () =>
      [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0],
    [orders],
  );

  const addresses = useMemo(() => {
    const seen = new Set<string>();
    return orders.filter((order) => {
      if (seen.has(order.address)) return false;
      seen.add(order.address);
      return true;
    });
  }, [orders]);

  const actions: AccountAction[] = [
    {
      title: "My Orders",
      icon: "receipt-outline",
      onPress: () => router.push("/orders"),
    },
    {
      title: "Track Order",
      icon: "navigate-outline",
      onPress: () =>
        recentOrder
          ? router.push({
              pathname: "/order/[id]",
              params: { id: recentOrder.id },
            })
          : router.push("/orders"),
    },
    {
      title: "Addresses",
      icon: "location-outline",
      onPress: () => setSection("addresses"),
    },
    {
      title: "Settings",
      icon: "settings-outline",
      onPress: () => setSection("settings"),
    },
    {
      title: "Manage Products",
      icon: "pricetag-outline",
      onPress: () => router.push("/admin/products"),
    },
  ];

  const title =
    section === "overview"
      ? "Account"
      : section === "addresses"
        ? "Addresses"
        : "Settings";

  const handleSignOut = async () => {
    setSigningOut(true);
    setSignOutError(null);
    try {
      await signOutCustomer();
      router.replace("/sign-in");
    } catch (error: unknown) {
      setSignOutError(customerAuthErrorMessage(error));
    } finally {
      setSigningOut(false);
    }
  };

  if (loading || !user) {
    return (
      <SafeAreaView
        style={[styles.safeArea, styles.loadingState, { backgroundColor: colors.background }]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (profileError || !profile) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <AppHeader title="Account" titleAlign="left" appearance="customer" />
        <View style={styles.profileError}>
          <Text style={[styles.profileTitle, { color: colors.textPrimary }]}>
            {profileError ? "Unable to load your profile" : "Customer profile not found"}
          </Text>
          <Text style={[styles.profileSubtitle, { color: colors.textSecondary }]}>
            {profileError ??
              "This signed-in account does not have a FootEria customer profile."}
          </Text>
          {profileError ? (
            <Button
              label="Try Again"
              onPress={refresh}
              fullWidth
              appearance="customer"
            />
          ) : null}
          <Button
            label="Sign Out"
            variant="outline"
            onPress={handleSignOut}
            fullWidth
            loading={signingOut}
            appearance="customer"
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <AppHeader
        title={title}
        titleAlign={section === "overview" ? "left" : "center"}
        showBackButton={section !== "overview"}
        onBackPress={() => setSection("overview")}
        appearance="customer"
      />

      {section === "overview" ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View
            style={[
              styles.profileCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.profileIcon,
                { backgroundColor: colors.primaryMuted },
              ]}
            >
              <Ionicons
                name="person-outline"
                size={24}
                color={colors.primary}
              />
            </View>
            <View style={styles.profileText}>
              <Text style={[styles.profileTitle, { color: colors.textPrimary }]}>
                {profile.fullName}
              </Text>
              <Text
                style={[
                  styles.profileSubtitle,
                  { color: colors.textSecondary },
                ]}
              >
                {profile.email}
              </Text>
              <Text
                style={[
                  styles.profileSubtitle,
                  { color: colors.textSecondary },
                ]}
              >
                {profile.mobileNumber}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.actionList,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {actions.map((action, index) => (
              <Pressable
                key={action.title}
                onPress={action.onPress}
                accessibilityRole="button"
                style={[
                  styles.actionRow,
                  index < actions.length - 1 && {
                    borderBottomColor: colors.border,
                    borderBottomWidth: StyleSheet.hairlineWidth,
                  },
                ]}
              >
                <Ionicons
                  name={action.icon}
                  size={21}
                  color={colors.textSecondary}
                />
                <Text style={[styles.actionTitle, { color: colors.textPrimary }]}>
                  {action.title}
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={colors.textSecondary}
                />
              </Pressable>
            ))}
          </View>
          {ordersError ? (
            <Text style={[styles.signOutError, { color: colors.error }]}>
              {ordersError}
            </Text>
          ) : null}
          {signOutError ? (
            <Text style={[styles.signOutError, { color: colors.error }]}>
              {signOutError}
            </Text>
          ) : null}
          <Button
            label="Sign Out"
            variant="outline"
            onPress={handleSignOut}
            fullWidth
            loading={signingOut}
            appearance="customer"
          />
        </ScrollView>
      ) : section === "settings" ? (
        <View style={styles.content}>
          <View
            style={[
              styles.settingRow,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.settingCopy}>
              <Text style={[styles.actionTitle, { color: colors.textPrimary }]}>
                Dark Mode
              </Text>
              <Text style={[styles.profileSubtitle, { color: colors.textSecondary }]}>
                Use a darker appearance
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={(enabled) => setTheme(enabled ? "dark" : "light")}
              accessibilityLabel="Dark Mode"
              trackColor={{ true: colors.primary }}
            />
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {addresses.length === 0 ? (
            <EmptyState
              icon="location-outline"
              title="No addresses yet"
              message="Addresses from completed orders will appear here."
              appearance="customer"
            />
          ) : (
            addresses.map((order) => (
              <View
                key={order.id}
                style={[
                  styles.addressCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.addressName, { color: colors.textPrimary }]}>
                  {order.customerName}
                </Text>
                <Text style={[styles.addressText, { color: colors.textSecondary }]}>
                  {order.address}, {order.city} {order.postalCode}
                </Text>
                <Text style={[styles.addressText, { color: colors.textSecondary }]}>
                  {order.phoneNumber}
                </Text>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  loadingState: {
    alignItems: "center",
    justifyContent: "center",
  },
  profileError: {
    flex: 1,
    justifyContent: "center",
    gap: 16,
    padding: 24,
  },
  signOutError: {
    fontSize: 13,
    lineHeight: 19,
  },
  content: {
    padding: 16,
    paddingBottom: 96,
    gap: 14,
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderWidth: 1,
    borderRadius: customerRadius.lg,
    gap: 12,
  },
  profileIcon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: customerRadius.pill,
  },
  profileText: {
    flex: 1,
    gap: 4,
  },
  profileTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  profileSubtitle: {
    fontSize: 13,
  },
  actionList: {
    borderWidth: 1,
    borderRadius: customerRadius.lg,
    overflow: "hidden",
  },
  actionRow: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 12,
  },
  actionTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
  },
  settingRow: {
    minHeight: 70,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: customerRadius.lg,
    paddingHorizontal: 16,
    gap: 12,
  },
  settingCopy: {
    flex: 1,
    gap: 4,
  },
  addressCard: {
    padding: 16,
    borderWidth: 1,
    borderRadius: customerRadius.lg,
    gap: 6,
  },
  addressName: {
    fontSize: 14,
    fontWeight: "800",
  },
  addressText: {
    fontSize: 13,
    lineHeight: 19,
  },
});
