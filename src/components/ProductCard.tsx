import { Ionicons } from "@expo/vector-icons";
import { memo, useRef, useState } from "react";
import {
    Animated,
    GestureResponderEvent,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { customerRadius, useAppTheme } from "@/hooks/useAppTheme";
import { FashionImage } from "@/components/FashionImage";
import { getCustomerCategoryLabel } from "@/constants/customerProductCategories";
import { getCustomerCategoryFallback } from "@/constants/customerPhotography";
import { formatGbpFromPkr } from "@/constants/currency";
import {
  getProductCartQuantity,
  useCartStore,
} from "@/store/cartStore";
import { useFavoritesStore } from "@/store/favoritesStore";

type ProductCardProps = {
  productId: string;
  image: { uri: string };
  title: string;
  category: string;
  price: number;
  rating: number;
  ratingCount: number;
  stock?: number;
  cardWidth?: number;
  onPress: () => void;
  onFavoritePress?: () => void;
  sizeRequired?: boolean;
};

export const ProductCard = memo(function ProductCard({
  productId,
  image,
  title,
  category,
  price,
  rating,
  ratingCount,
  stock,
  cardWidth,
  onPress,
  onFavoritePress,
  sizeRequired = false,
}: ProductCardProps) {
  const { colors, isDark } = useAppTheme("customer");
  // Subscribed directly (not passed down as a prop computed by a memoized
  // parent) so this card re-renders the instant its own favorite flag
  // changes, regardless of whether the parent list re-invokes renderItem.
  const isFavorite = useFavoritesStore((state) =>
    state.ids.includes(productId),
  );
  const addItem = useCartStore((state) => state.addItem);
  const productCartQuantity = useCartStore((state) =>
    getProductCartQuantity(state.items, productId),
  );
  const [justAdded, setJustAdded] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;
  const cartScale = useRef(new Animated.Value(1)).current;

  const bounce = (value: Animated.Value) => {
    Animated.sequence([
      Animated.timing(value, {
        toValue: 0.96,
        duration: 70,
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.spring(value, {
        toValue: 1,
        useNativeDriver: Platform.OS !== "web",
        speed: 30,
        bounciness: 8,
      }),
    ]).start();
  };

  const handleAddToCart = (event: GestureResponderEvent) => {
    event.stopPropagation();
    if (
      sizeRequired ||
      stock === 0 ||
      (stock !== undefined && productCartQuantity >= stock)
    ) {
      onPress();
      return;
    }
    bounce(cartScale);
    addItem({
      id: productId,
      title,
      price,
      image,
      quantity: 1,
      ...(stock !== undefined ? { stock } : {}),
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        style={[
          styles.card,
          cardWidth ? { width: cardWidth } : null,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
        activeOpacity={0.9}
        onPress={() => {
          bounce(scale);
          onPress();
        }}
      >
        <FashionImage
          source={image}
          style={[styles.image, { backgroundColor: colors.primaryMuted }]}
          fallbackSource={getCustomerCategoryFallback(category)}
          resizeMode={
            category.toLowerCase().includes("leather shoes") ? "contain" : "cover"
          }
          fallbackIcon={
            category.toLowerCase().includes("leather shoes")
              ? "footsteps-outline"
              : "shirt-outline"
          }
          fallbackLabel={getCustomerCategoryLabel(category).toUpperCase()}
        >
          <TouchableOpacity
            style={[
              styles.favoriteButton,
              {
                backgroundColor: isDark
                  ? "rgba(33,29,24,0.88)"
                  : "rgba(255,254,252,0.94)",
              },
            ]}
            activeOpacity={0.8}
            onPress={(event) => {
              event.stopPropagation();
              onFavoritePress?.();
            }}
            accessibilityRole="button"
            accessibilityLabel={
              isFavorite ? "Remove from favorites" : "Add to favorites"
            }
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={17}
              color={isFavorite ? colors.error : colors.textSecondary}
            />
          </TouchableOpacity>
        </FashionImage>

        <View style={styles.content}>
          <Text
            style={[styles.categoryText, { color: colors.secondary }]}
            numberOfLines={1}
          >
            {getCustomerCategoryLabel(category).toUpperCase()}
          </Text>

          <Text
            style={[styles.title, { color: colors.textPrimary }]}
            numberOfLines={2}
          >
            {title}
          </Text>

          {rating > 0 && ratingCount > 0 ? (
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={13} color={colors.warning} />
              <Text style={[styles.ratingText, { color: colors.textSecondary }]}>
                {rating.toFixed(1)}
              </Text>
            </View>
          ) : null}

          <View style={styles.footerRow}>
            <Text style={[styles.price, { color: colors.textPrimary }]}>
              {formatGbpFromPkr(price)}
            </Text>
            <Animated.View style={{ transform: [{ scale: cartScale }] }}>
              <TouchableOpacity
                style={[
                  styles.addButton,
                  { backgroundColor: justAdded ? colors.success : colors.primary },
                ]}
                activeOpacity={0.85}
                onPress={handleAddToCart}
                accessibilityRole="button"
                accessibilityLabel={
                  sizeRequired
                    ? `Choose a size for ${title}`
                    : stock === 0
                      ? `View unavailable item ${title}`
                      : stock !== undefined && productCartQuantity >= stock
                        ? `View stock details for ${title}`
                      : `Add ${title} to cart`
                }
              >
                <Ionicons
                  name={justAdded ? "checkmark" : "cart-outline"}
                  size={17}
                  color={colors.white}
                />
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: customerRadius.md,
    overflow: "hidden",
    width: 172,
    marginBottom: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#E8E0D6",
  },
  image: {
    width: "100%",
    height: 190,
  },
  favoriteButton: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: customerRadius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    minHeight: 128,
    padding: 12,
    gap: 6,
  },
  categoryText: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.1,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 19,
    // Reserves space for the full 2-line clamp (numberOfLines={2} below)
    // regardless of actual title length. Without this, a 1-line title makes
    // a shorter card than a 2-line title, so grid rows end up with
    // inconsistent real heights. FlatList has no getItemLayout, so
    // VirtualizedList estimates unmeasured row heights from a running
    // average and represents them with a leading spacer; when a row's real
    // height doesn't match that average, the spacer gets resized, shifting
    // everything currently on screen — the visible "jump". Uniform card
    // height keeps every row identical, so the estimate is always correct.
    minHeight: 38,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "700",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 2,
  },
  price: {
    fontSize: 15,
    fontWeight: "700",
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: customerRadius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
});
