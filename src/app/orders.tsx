import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/Button";
import { CustomerAuthGate } from "@/components/CustomerAuthGate";
import { EmptyState } from "@/components/EmptyState";
import { formatGbpFromPkr } from "@/constants/currency";
import { customerRadius, useAppTheme } from "@/hooks/useAppTheme";
import { useCustomerOrders } from "@/hooks/useCustomerOrders";
import { useCustomerSession } from "@/hooks/useCustomerSession";

export default function OrdersScreen() {
  return (
    <CustomerAuthGate>
      <OrdersContent />
    </CustomerAuthGate>
  );
}

function OrdersContent() {
  const router = useRouter();
  const { user } = useCustomerSession();
  const { orders, loading, error, refresh } = useCustomerOrders(
    user?.uid ?? null,
  );
  const { colors } = useAppTheme("customer");

  const sortedOrders = orders;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Orders"
        showBackButton
        onBackPress={() => router.back()}
        appearance="customer"
      />

      {loading ? (
        <View style={styles.emptyWrapper}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.stateText, { color: colors.textSecondary }]}>
            Loading your orders…
          </Text>
        </View>
      ) : error ? (
        <View style={styles.emptyWrapper}>
          <Text style={[styles.stateText, { color: colors.error }]}>{error}</Text>
          <Button
            label="Try again"
            onPress={refresh}
            fullWidth
            appearance="customer"
          />
        </View>
      ) : sortedOrders.length === 0 ? (
        <View style={styles.emptyWrapper}>
          <EmptyState
            icon="receipt-outline"
            title="No orders yet"
            message="Your completed purchases will appear here."
            appearance="customer"
          />
          <Button
            label="Start Shopping"
            onPress={() => router.push("/")}
            fullWidth
            appearance="customer"
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {sortedOrders.map((order) => (
            <TouchableOpacity
              key={order.id}
              style={[styles.orderCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              activeOpacity={0.85}
              onPress={() =>
                router.push({
                  pathname: "/order/[id]",
                  params: { id: order.id },
                })
              }
              accessibilityRole="button"
              accessibilityLabel={`View order ${order.orderNumber}`}
            >
              <View style={styles.orderHeader}>
                <Text style={[styles.orderNumber, { color: colors.textPrimary }]}>
                  {order.orderNumber}
                </Text>
                <Text style={[styles.orderDate, { color: colors.textSecondary }]}>
                  {new Date(order.createdAt).toLocaleDateString()}
                </Text>
              </View>

              <Text style={[styles.customerName, { color: colors.textPrimary }]}>
                {order.customerName}
              </Text>
              <Text
                style={[styles.address, { color: colors.textSecondary }]}
                numberOfLines={2}
              >
                {order.address}, {order.city} {order.postalCode}
              </Text>

              <View style={styles.footerRow}>
                <View>
                  <Text style={[styles.itemsCount, { color: colors.textSecondary }]}>
                    {order.items.length} item(s)
                  </Text>
                  <Text style={[styles.total, { color: colors.primary }]}>
                    Total: {formatGbpFromPkr(order.total)}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  emptyWrapper: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 20,
    alignItems: "center",
  },
  content: {
    padding: 16,
    paddingBottom: 32,
    width: "100%",
    maxWidth: 840,
    alignSelf: "center",
  },
  orderCard: {
    borderRadius: customerRadius.lg,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: "800",
  },
  orderDate: {
    fontSize: 12,
  },
  customerName: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  address: {
    fontSize: 13,
    marginBottom: 8,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  itemsCount: {
    fontSize: 13,
    marginBottom: 4,
  },
  total: {
    fontWeight: "800",
  },
  stateText: {
    fontSize: 14,
    textAlign: "center",
  },
});
