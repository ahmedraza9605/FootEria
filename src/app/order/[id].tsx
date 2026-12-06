import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { CustomerAuthGate } from "@/components/CustomerAuthGate";
import { formatGbpFromPkr } from "@/constants/currency";
import { customerRadius, useAppTheme } from "@/hooks/useAppTheme";
import { useOrdersStore } from "@/store/ordersStore";

export default function OrderDetailScreen() {
  return (
    <CustomerAuthGate>
      <OrderDetailContent />
    </CustomerAuthGate>
  );
}

function OrderDetailContent() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders } = useOrdersStore();
  const { colors } = useAppTheme("customer");

  const order = useMemo(
    () => orders.find((entry) => entry.id === id),
    [id, orders],
  );

  if (!order) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <AppHeader
          title="Order Details"
          showBackButton
          onBackPress={() => router.back()}
          appearance="customer"
        />
        <View style={styles.centered}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Order not found.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <AppHeader
        title="Order Details"
        showBackButton
        onBackPress={() => router.back()}
        appearance="customer"
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Order Number</Text>
          <Text style={[styles.value, { color: colors.textPrimary }]}>
            {order.orderNumber}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Date</Text>
          <Text style={[styles.value, { color: colors.textPrimary }]}>
            {new Date(order.createdAt).toLocaleString()}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Status</Text>
          <View style={[styles.statusBadge, { backgroundColor: colors.successMuted }]}>
            <Text style={[styles.statusText, { color: colors.successMutedText }]}>
              Confirmed
            </Text>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Customer Information</Text>
          <Text style={[styles.value, { color: colors.textPrimary }]}>
            {order.customerName}
          </Text>
          <Text style={[styles.value, { color: colors.textPrimary }]}>
            {order.phoneNumber}
          </Text>
          <Text style={[styles.value, { color: colors.textPrimary }]}>
            {order.address}, {order.city} {order.postalCode}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Products</Text>
          {order.items.map((item) => (
            <View
              key={`${item.id}-${item.size ?? "one-size"}`}
              style={[styles.itemRow, { borderBottomColor: colors.border }]}
            >
              <View style={styles.itemCopy}>
                <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                  {item.title}
                </Text>
                <Text style={[styles.itemMeta, { color: colors.textSecondary }]}>
                  {item.size ? `Size ${item.size} · ` : ""}
                  Qty {item.quantity}
                </Text>
              </View>
              <Text style={[styles.itemMeta, { color: colors.textSecondary }]}>
                {formatGbpFromPkr(item.price * item.quantity)}
              </Text>
            </View>
          ))}
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.totalRow}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Subtotal</Text>
            <Text style={[styles.value, { color: colors.textPrimary }]}>
              {formatGbpFromPkr(order.subtotal)}
            </Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Delivery</Text>
            <Text style={[styles.value, { color: colors.textPrimary }]}>
              {formatGbpFromPkr(order.deliveryFee)}
            </Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Total</Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>
              {formatGbpFromPkr(order.total)}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
    width: "100%",
    maxWidth: 840,
    alignSelf: "center",
  },
  card: {
    borderRadius: customerRadius.lg,
    padding: 16,
    marginBottom: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
  },
  value: {
    fontSize: 15,
    marginBottom: 4,
  },
  statusBadge: {
    alignSelf: "flex-start",
    borderRadius: customerRadius.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 2,
  },
  statusText: {
    fontSize: 13,
    fontWeight: "800",
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  itemTitle: {
    fontSize: 14,
  },
  itemCopy: {
    flex: 1,
  },
  itemMeta: {
    fontSize: 13,
    marginLeft: 8,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  totalValue: {
    fontSize: 15,
    fontWeight: "800",
  },
});
