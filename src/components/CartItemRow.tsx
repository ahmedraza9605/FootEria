import { Ionicons } from "@expo/vector-icons";
import { memo, useRef } from "react";
import {
    Animated,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { customerRadius, useAppTheme } from "@/hooks/useAppTheme";
import { FashionImage } from "@/components/FashionImage";
import { formatGbpFromPkr } from "@/constants/currency";
import { CartItem } from "@/store/cartStore";

type CartItemRowProps = {
  item: CartItem;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
  canIncrease?: boolean;
};

export const CartItemRow = memo(function CartItemRow({
  item,
  onIncrease,
  onDecrease,
  onRemove,
  canIncrease = true,
}: CartItemRowProps) {
  const { colors } = useAppTheme("customer");
  const animatedValue = useRef(new Animated.Value(1)).current;

  const animatePress = () => {
    Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: 0.94,
        duration: 80,
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 120,
        useNativeDriver: Platform.OS !== "web",
      }),
    ]).start();
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <FashionImage
        source={item.image}
        style={styles.image}
        resizeMode="cover"
        fallbackIcon="bag-handle-outline"
      />

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={2}>
            {item.title}
          </Text>
          <TouchableOpacity
            style={[styles.removeButton, { backgroundColor: colors.errorMuted }]}
            activeOpacity={0.8}
            onPress={() => {
              animatePress();
              onRemove();
            }}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${item.title} from cart`}
          >
            <Ionicons name="trash-outline" size={16} color={colors.error} />
          </TouchableOpacity>
        </View>

        {item.size ? (
          <Text style={[styles.size, { color: colors.textSecondary }]}>
            Size: {item.size}
          </Text>
        ) : null}
        {item.stock !== undefined ? (
          <Text style={[styles.size, { color: colors.textSecondary }]}>
            {item.stock} available
          </Text>
        ) : null}

        <Text style={[styles.price, { color: colors.primary }]}>
          {formatGbpFromPkr(item.price * item.quantity)}
        </Text>

        <View style={styles.footerRow}>
          <Animated.View
            style={[
              styles.stepper,
              { backgroundColor: colors.chip, transform: [{ scale: animatedValue }] },
            ]}
          >
            <TouchableOpacity
              style={[styles.stepButton, { backgroundColor: colors.surface }]}
              activeOpacity={0.8}
              onPress={() => {
                animatePress();
                onDecrease();
              }}
              accessibilityRole="button"
              accessibilityLabel={`Decrease quantity of ${item.title}`}
            >
              <Ionicons name="remove" size={16} color={colors.textPrimary} />
            </TouchableOpacity>

            <Text style={[styles.quantity, { color: colors.textPrimary }]}>
              {item.quantity}
            </Text>

            <TouchableOpacity
              style={[styles.stepButton, { backgroundColor: colors.surface }]}
              activeOpacity={0.8}
              disabled={
                !canIncrease ||
                (item.stock !== undefined && item.quantity >= item.stock)
              }
              onPress={() => {
                animatePress();
                onIncrease();
              }}
              accessibilityRole="button"
              accessibilityLabel={`Increase quantity of ${item.title}`}
            >
              <Ionicons name="add" size={16} color={colors.textPrimary} />
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    borderRadius: customerRadius.md,
    padding: 14,
    marginBottom: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  image: {
    width: 88,
    height: 88,
    borderRadius: customerRadius.sm,
  },
  content: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "space-between",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    marginRight: 8,
  },
  removeButton: {
    width: 30,
    height: 30,
    borderRadius: customerRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  price: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 6,
  },
  size: {
    fontSize: 12,
    marginTop: 4,
  },
  footerRow: {
    marginTop: 10,
    alignItems: "flex-start",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: customerRadius.pill,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  stepButton: {
    width: 28,
    height: 28,
    borderRadius: customerRadius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  quantity: {
    marginHorizontal: 12,
    fontSize: 14,
    fontWeight: "700",
    minWidth: 16,
    textAlign: "center",
  },
});
