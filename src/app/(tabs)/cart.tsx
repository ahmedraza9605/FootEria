import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/Button";
import { CartItemRow } from "@/components/CartItemRow";
import { EmptyState } from "@/components/EmptyState";
import { formatGbpFromPkr } from "@/constants/currency";
import { customerRadius, useAppTheme } from "@/hooks/useAppTheme";
import {
  calculateCartTotals,
  getCartItemKey,
  getProductCartQuantity,
  useCartStore,
} from "@/store/cartStore";

export default function CartScreen() {
  const router = useRouter();
  const {
    items,
    isHydrated,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  } = useCartStore();
  const { colors } = useAppTheme("customer");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 220);
    return () => clearTimeout(timer);
  }, []);

  // Derived directly from `items` (the store's only source of truth) instead
  // of caching item count/subtotal/total behind separately-read store
  // getters, which could be memoized independently of the quantities that
  // actually produced them.
  const { itemCount, subtotal, deliveryFee, total } = useMemo(
    () => calculateCartTotals(items),
    [items],
  );

  if (loading || !isHydrated) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <AppHeader
          title="Your bag"
          titleAlign="left"
          appearance="customer"
        />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Preparing your cart…
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (items.length === 0) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <AppHeader
          title="Your bag"
          titleAlign="left"
          appearance="customer"
        />
        <View style={styles.emptyWrapper}>
          <EmptyState
            icon="cart-outline"
            title="Your bag is empty"
            message="Add a few favorites and they’ll appear here instantly."
            appearance="customer"
          />
          <Button
            label="Continue Shopping"
            onPress={() => router.push("/")}
            fullWidth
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
        title="Your bag"
        titleAlign="left"
        appearance="customer"
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.summaryCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.summaryRow}>
            <Text
              style={[styles.summaryLabel, { color: colors.textSecondary }]}
            >
              Items
            </Text>
            <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>
              {itemCount}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text
              style={[styles.summaryLabel, { color: colors.textSecondary }]}
            >
              Subtotal
            </Text>
            <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>
              {formatGbpFromPkr(subtotal)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text
              style={[styles.summaryLabel, { color: colors.textSecondary }]}
            >
              Delivery
            </Text>
            <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>
              {formatGbpFromPkr(deliveryFee)}
            </Text>
          </View>
          <View
            style={[
              styles.summaryRow,
              styles.summaryRowTotal,
              { borderTopColor: colors.border },
            ]}
          >
            <Text style={[styles.totalLabel, { color: colors.textPrimary }]}>
              Total
            </Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>
              {formatGbpFromPkr(total)}
            </Text>
          </View>
        </View>

        {items.map((item) => (
          <CartItemRow
            key={getCartItemKey(item)}
            item={item}
            onIncrease={() => increaseQuantity(getCartItemKey(item))}
            onDecrease={() => decreaseQuantity(getCartItemKey(item))}
            onRemove={() => removeItem(getCartItemKey(item))}
            canIncrease={
              item.stock === undefined ||
              getProductCartQuantity(items, item.id) < item.stock
            }
          />
        ))}

        <View style={styles.actionsRow}>
          <Button
            label="Clear Cart"
            variant="outline"
            onPress={clearCart}
            style={styles.actionButton}
            appearance="customer"
          />
          <Button
            label="Checkout"
            onPress={() => router.push("/checkout")}
            style={styles.actionButton}
            appearance="customer"
          />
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
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingText: {
    marginTop: 10,
  },
  emptyWrapper: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 20,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
    width: "100%",
    maxWidth: 840,
    alignSelf: "center",
  },
  summaryCard: {
    borderRadius: customerRadius.lg,
    padding: 18,
    marginBottom: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "700",
  },
  summaryRowTotal: {
    borderTopWidth: 1,
    paddingTop: 10,
    marginTop: 8,
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "800",
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "800",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
  },
});
