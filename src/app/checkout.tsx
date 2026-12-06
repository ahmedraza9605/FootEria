import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/Button";
import { CustomerAuthGate } from "@/components/CustomerAuthGate";
import { FashionImage } from "@/components/FashionImage";
import { FormField } from "@/components/FormField";
import { formatGbpFromPkr } from "@/constants/currency";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useCustomerSession } from "@/hooks/useCustomerSession";
import {
  isValidMobileNumber,
  normalizeMobileNumber,
} from "@/services/customerAuthService";
import { createCustomerOrder } from "@/services/orderService";
import { auth } from "@/services/firebase";
import {
  calculateCartTotals,
  useCartStore,
} from "@/store/cartStore";
import { Order, useOrdersStore } from "@/store/ordersStore";

type CheckoutForm = {
  fullName: string;
  phoneNumber: string;
  address: string;
  city: string;
  postalCode: string;
};

type Errors = Partial<Record<keyof CheckoutForm, string>>;

export default function CheckoutScreen() {
  return (
    <CustomerAuthGate>
      <CheckoutContent />
    </CustomerAuthGate>
  );
}

function CheckoutContent() {
  const router = useRouter();
  const { items, clearCart } = useCartStore();
  const addOrder = useOrdersStore((state) => state.addOrder);
  const { user, profile } = useCustomerSession();
  const customerUid = user?.uid ?? auth.currentUser?.uid ?? null;
  const { colors } = useAppTheme("customer");
  const { width: windowWidth } = useWindowDimensions();
  const isWide = windowWidth > 820;
  const [form, setForm] = useState<CheckoutForm>({
    fullName: "",
    phoneNumber: "",
    address: "",
    city: "",
    postalCode: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const { subtotal, deliveryFee, total } = useMemo(
    () => calculateCartTotals(items),
    [items],
  );

  useEffect(() => {
    if (!profile) return;
    setForm((current) => ({
      ...current,
      fullName: current.fullName || profile.fullName,
      phoneNumber: current.phoneNumber || profile.mobileNumber,
    }));
  }, [profile]);

  const validate = () => {
    const nextErrors: Errors = {};

    if (form.fullName.trim().length < 2) {
      nextErrors.fullName = "Enter your full name.";
    }
    if (!isValidMobileNumber(form.phoneNumber)) {
      nextErrors.phoneNumber = "Enter a valid WhatsApp number.";
    }
    if (form.address.trim().length < 10) {
      nextErrors.address = "Enter your complete delivery address.";
    }
    if (form.city.trim().length < 2) {
      nextErrors.city = "Enter your city.";
    }
    if (!/^\d{5}$/.test(form.postalCode.trim())) {
      nextErrors.postalCode = "Enter a valid 5-digit postal code.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const updateField = (field: keyof CheckoutForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError(null);
  };

  const handlePlaceOrder = async () => {
    setSubmitError(null);
    if (!validate() || items.length === 0) return;
    if (!customerUid) {
      setSubmitError("Sign in again before placing your order.");
      return;
    }

    const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;
    const order: Omit<Order, "id"> = {
      customerUid,
      orderNumber,
      customerName: form.fullName.trim(),
      phoneNumber: normalizeMobileNumber(form.phoneNumber),
      address: form.address.trim(),
      city: form.city.trim(),
      postalCode: form.postalCode.trim(),
      items: items.map((item) => ({
        id: item.id,
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
        ...(item.size ? { size: item.size } : {}),
      })),
      subtotal,
      deliveryFee,
      total,
      createdAt: new Date().toISOString(),
    };

    setSaving(true);
    try {
      const savedOrder = await createCustomerOrder(order);
      addOrder(savedOrder);
      clearCart();
      router.replace({
        pathname: "/order/[id]",
        params: { id: savedOrder.id },
      });
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to save your order. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Checkout"
        showBackButton
        onBackPress={() => router.back()}
        appearance="customer"
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.eyebrow, { color: colors.primary }]}>
          YOUR ORDER
        </Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          Review & checkout
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Confirm each item and your delivery details before placing your order.
        </Text>

        <View style={[styles.checkoutColumns, isWide && styles.wideColumns]}>
          <View
            style={[
              styles.card,
              isWide && styles.summaryCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Order summary
            </Text>
            {items.map((item, index) => (
              <View
                key={`${item.id}-${item.size ?? "one-size"}-${index}`}
                style={[
                  styles.orderItem,
                  index < items.length - 1 && {
                    borderBottomColor: colors.border,
                    borderBottomWidth: StyleSheet.hairlineWidth,
                  },
                ]}
              >
                <FashionImage
                  source={item.image}
                  style={styles.itemImage}
                  resizeMode="cover"
                  fallbackIcon="bag-handle-outline"
                />
                <View style={styles.orderItemCopy}>
                  <Text
                    style={[styles.itemName, { color: colors.textPrimary }]}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Text>
                  <Text style={[styles.itemMeta, { color: colors.textSecondary }]}>
                    {item.size ? `Size ${item.size} · ` : ""}
                    Qty {item.quantity}
                  </Text>
                </View>
                <Text style={[styles.itemTotal, { color: colors.textPrimary }]}>
                  {formatGbpFromPkr(item.price * item.quantity)}
                </Text>
              </View>
            ))}
            <View style={styles.totalLine}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Subtotal
              </Text>
              <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>
                {formatGbpFromPkr(subtotal)}
              </Text>
            </View>
            <View style={styles.totalLine}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Delivery
              </Text>
              <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>
                {formatGbpFromPkr(deliveryFee)}
              </Text>
            </View>
            <View style={[styles.grandTotal, { borderTopColor: colors.border }]}>
              <Text style={[styles.grandTotalLabel, { color: colors.textPrimary }]}>
                Total
              </Text>
              <Text style={[styles.grandTotalValue, { color: colors.primary }]}>
                {formatGbpFromPkr(total)}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.card,
              isWide && styles.deliveryCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Delivery details
            </Text>
            <FormField
              appearance="customer"
              label="Full Name"
              placeholder="Your full name"
              value={form.fullName}
              error={errors.fullName}
              autoComplete="name"
              textContentType="name"
              onChangeText={(text) => updateField("fullName", text)}
            />
            <FormField
              appearance="customer"
              label="WhatsApp Number"
              placeholder="+92 300 1234567"
              value={form.phoneNumber}
              error={errors.phoneNumber}
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              onChangeText={(text) => updateField("phoneNumber", text)}
            />
            <FormField
              appearance="customer"
              label="Complete Delivery Address"
              placeholder="House, street, area and nearby landmark"
              value={form.address}
              error={errors.address}
              multiline
              autoComplete="street-address"
              textContentType="streetAddressLine1"
              onChangeText={(text) => updateField("address", text)}
            />
            <View style={styles.cityRow}>
              <View style={styles.cityField}>
                <FormField
                  appearance="customer"
                  label="City"
                  placeholder="City"
                  value={form.city}
                  error={errors.city}
                  textContentType="addressCity"
                  onChangeText={(text) => updateField("city", text)}
                />
              </View>
              <View style={styles.postalField}>
                <FormField
                  appearance="customer"
                  label="Postal Code"
                  placeholder="54000"
                  value={form.postalCode}
                  error={errors.postalCode}
                  keyboardType="number-pad"
                  onChangeText={(text) => updateField("postalCode", text)}
                />
              </View>
            </View>
            <View style={styles.securityNote}>
              <Ionicons name="lock-closed-outline" size={15} color={colors.primary} />
              <Text style={[styles.noteText, { color: colors.textSecondary }]}>
                Order details are saved securely to your FootEria account.
              </Text>
            </View>
          </View>
        </View>

        {submitError ? (
          <Text style={[styles.submitError, { color: colors.error }]} role="alert">
            {submitError}
          </Text>
        ) : null}
        <Button
          label={saving ? "Saving your order" : "Place order"}
          onPress={handlePlaceOrder}
          disabled={saving || items.length === 0 || !customerUid}
          loading={saving}
          fullWidth
          size="lg"
          appearance="customer"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    padding: 18,
    paddingBottom: 100,
    width: "100%",
    maxWidth: 1050,
    alignSelf: "center",
  },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 1.6,
    fontWeight: "800",
    marginTop: 12,
    marginBottom: 8,
  },
  title: {
    fontSize: 30,
    lineHeight: 37,
    fontFamily: "serif",
    fontWeight: "500",
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
    marginBottom: 20,
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    padding: 20,
    marginBottom: 14,
  },
  checkoutColumns: {
    gap: 14,
  },
  wideColumns: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
  },
  summaryCard: {
    flex: 0.9,
  },
  deliveryCard: {
    flex: 1.1,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 14,
  },
  orderItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 12,
  },
  itemImage: {
    width: 48,
    height: 58,
    borderRadius: 4,
  },
  orderItemCopy: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
  },
  itemMeta: {
    fontSize: 12,
    marginTop: 5,
  },
  itemTotal: {
    fontSize: 13,
    fontWeight: "600",
  },
  totalLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  summaryLabel: {
    fontSize: 13,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: "600",
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    paddingTop: 14,
    marginTop: 14,
  },
  grandTotalLabel: {
    fontSize: 15,
    fontWeight: "700",
  },
  grandTotalValue: {
    fontSize: 17,
    fontWeight: "800",
  },
  cityRow: {
    flexDirection: "row",
    gap: 12,
  },
  cityField: {
    flex: 1.2,
  },
  postalField: {
    flex: 1,
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  submitError: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
});
