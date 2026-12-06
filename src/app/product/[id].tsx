import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/Button";
import { FashionImage } from "@/components/FashionImage";
import { ProductCard } from "@/components/ProductCard";
import { formatGbpFromPkr } from "@/constants/currency";
import { getCustomerCategoryLabel } from "@/constants/customerProductCategories";
import { getCustomerCategoryFallback } from "@/constants/customerPhotography";
import { useProducts } from "@/hooks/useProducts";
import { customerRadius, useAppTheme } from "@/hooks/useAppTheme";
import { fetchProductById } from "@/services/productService";
import {
  calculateCartTotals,
  getProductCartQuantity,
  useCartStore,
} from "@/store/cartStore";
import { useFavoritesStore } from "@/store/favoritesStore";
import { Product } from "@/types/product";

const JACKET_SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL"];

export default function ProductDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width: windowWidth } = useWindowDimensions();
  const isWide = windowWidth > 820;
  const { products: catalogProducts } = useProducts();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const galleryRef = useRef<ScrollView>(null);
  const { colors } = useAppTheme("customer");
  const addItem = useCartStore((state) => state.addItem);
  const cartItems = useCartStore((state) => state.items);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

  const { itemCount } = useMemo(() => calculateCartTotals(cartItems), [cartItems]);
  const favorite = useFavoritesStore((state) =>
    product ? state.ids.includes(product.id) : false,
  );
  const currentCartQuantity = product
    ? getProductCartQuantity(cartItems, product.id)
    : 0;
  const remainingStock = product
    ? Math.max(0, product.stock - currentCartQuantity)
    : 0;

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      setLoading(true);
      setError(null);
      setSelectedSize(null);
      setQuantity(1);
      setActiveImageIndex(0);
      setSizeError(null);
      setActionFeedback(null);
      try {
        const item = await fetchProductById(String(id));
        if (active) setProduct(item);
      } catch (loadError: unknown) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load product.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (id) void loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!actionFeedback) return;
    const timeout = setTimeout(() => setActionFeedback(null), 2600);
    return () => clearTimeout(timeout);
  }, [actionFeedback]);

  useEffect(() => {
    setQuantity((current) =>
      Math.min(current, Math.max(remainingStock, 1)),
    );
  }, [remainingStock]);

  const isLeatherShoe =
    product?.category.toLowerCase().includes("leather shoes") ?? false;
  const sizeOptions = useMemo(() => {
    if (!product) return [];
    if (product.category.toLowerCase().includes("jacket")) {
      return [...new Set([...JACKET_SIZE_OPTIONS, ...product.sizes])];
    }
    if (!isLeatherShoe) return [...new Set(product.sizes)];

    const catalogSizes = catalogProducts
      .filter(
        (candidate) =>
          candidate.category.toLowerCase() === product.category.toLowerCase(),
      )
      .flatMap((candidate) => candidate.sizes);
    return [...new Set([...catalogSizes, ...product.sizes])].sort(
      (left, right) => Number(left) - Number(right),
    );
  }, [catalogProducts, isLeatherShoe, product]);

  const relatedProducts = useMemo(
    () =>
      product
        ? catalogProducts
            .filter(
              (candidate) =>
                candidate.id !== product.id &&
                candidate.category.toLowerCase() ===
                  product.category.toLowerCase(),
            )
            .slice(0, 6)
        : [],
    [catalogProducts, product],
  );

  const galleryImages = useMemo(
    () => (product ? [product.image] : []),
    [product],
  );
  const galleryWidth = isWide
    ? (Math.min(windowWidth, 1120) - 80) * 0.52
    : Math.min(windowWidth - 40, 760);
  const galleryHeight = isLeatherShoe
    ? galleryWidth * 0.82
    : Math.min(galleryWidth * 1.12, 580);

  const handleAddToCart = () => {
    if (!product) return;
    if (sizeOptions.length > 0 && !selectedSize) {
      setSizeError("Please choose a size before adding this piece to your bag.");
      return;
    }

    if (quantity > remainingStock) {
      setSizeError("Your selected quantity exceeds the remaining stock.");
      return;
    }

    addItem({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity,
      stock: product.stock,
      ...(selectedSize ? { size: selectedSize } : {}),
    });
    setSizeError(null);
    setActionFeedback(
      `${quantity} ${quantity === 1 ? "piece" : "pieces"} added to your bag.`,
    );
  };

  const handleToggleFavorite = () => {
    if (!product) return;
    toggleFavorite(product.id);
    setActionFeedback(
      favorite ? "Removed from your wishlist." : "Saved to your wishlist.",
    );
  };

  const handleGalleryScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const pageWidth = event.nativeEvent.layoutMeasurement.width;
    if (pageWidth > 0) {
      setActiveImageIndex(
        Math.round(event.nativeEvent.contentOffset.x / pageWidth),
      );
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <AppHeader
          title="Product details"
          showBackButton
          onBackPress={() => router.back()}
          appearance="customer"
        />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.statusText, { color: colors.textSecondary }]}>
            Loading piece…
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !product) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <AppHeader
          title="Product details"
          showBackButton
          onBackPress={() => router.back()}
          appearance="customer"
        />
        <View style={styles.centered}>
          <Text style={[styles.errorText, { color: colors.error }]}>
            {error ?? "Product not found."}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Product details"
        showBackButton
        onBackPress={() => router.back()}
        appearance="customer"
        actions={[
          {
            icon: favorite ? "heart" : "heart-outline",
            onPress: handleToggleFavorite,
            accessibilityLabel: favorite
              ? "Remove from wishlist"
              : "Add to wishlist",
          },
          {
            icon: "bag-handle-outline",
            onPress: () => router.push("/cart"),
            accessibilityLabel: "Open shopping bag",
            badge: itemCount,
          },
        ]}
      />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          isWide && styles.wideContent,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.productLayout, isWide && styles.wideProductLayout]}>
          <View style={[styles.galleryColumn, isWide && { width: galleryWidth }]}>
          <View
            style={[
              styles.galleryFrame,
              {
                width: galleryWidth,
                height: galleryHeight,
                backgroundColor: colors.primaryMuted,
                borderColor: colors.border,
              },
            ]}
          >
            <ScrollView
              ref={galleryRef}
              horizontal
              pagingEnabled
              scrollEnabled={galleryImages.length > 1}
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleGalleryScroll}
              style={{ width: galleryWidth, height: galleryHeight }}
            >
              {galleryImages.map((image, index) => (
                <Pressable
                  key={`${image.uri}-${index}`}
                  onPress={() => setIsZoomed(true)}
                  accessibilityRole="button"
                  accessibilityLabel={`Zoom product image ${index + 1}`}
                  style={{ width: galleryWidth, height: galleryHeight }}
                >
                  <FashionImage
                    source={image}
                    style={styles.galleryImage}
                    fallbackSource={getCustomerCategoryFallback(product.category)}
                    resizeMode={isLeatherShoe ? "contain" : "cover"}
                    fallbackIcon={
                      isLeatherShoe
                        ? "footsteps-outline"
                        : "shirt-outline"
                    }
                    fallbackLabel={getCustomerCategoryLabel(
                      product.category,
                    ).toUpperCase()}
                  />
                </Pressable>
              ))}
            </ScrollView>
            <View
              style={[
                styles.imageCount,
                { backgroundColor: colors.background },
              ]}
            >
              <Text style={[styles.imageCountText, { color: colors.textPrimary }]}>
                {String(activeImageIndex + 1).padStart(2, "0")} /{" "}
                {String(galleryImages.length).padStart(2, "0")}
              </Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.thumbnailList}
          >
            {galleryImages.map((image, index) => {
              const isActive = index === activeImageIndex;
              return (
                <Pressable
                  key={`thumbnail-${image.uri}-${index}`}
                  onPress={() => {
                    setActiveImageIndex(index);
                    galleryRef.current?.scrollTo({
                      x: index * galleryWidth,
                      animated: true,
                    });
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Show product image ${index + 1}`}
                  accessibilityState={{ selected: isActive }}
                  style={[
                    styles.thumbnail,
                    {
                      borderColor: isActive ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <FashionImage
                    source={image}
                    style={styles.thumbnailImage}
                    fallbackSource={getCustomerCategoryFallback(product.category)}
                    resizeMode={isLeatherShoe ? "contain" : "cover"}
                    fallbackIcon={
                      isLeatherShoe
                        ? "footsteps-outline"
                        : "shirt-outline"
                    }
                    fallbackLabel={getCustomerCategoryLabel(
                      product.category,
                    ).toUpperCase()}
                  />
                </Pressable>
              );
            })}
            <Text style={[styles.galleryHint, { color: colors.textSecondary }]}>
              Tap image to enlarge
            </Text>
          </ScrollView>

          </View>

          <View style={[styles.info, isWide && styles.wideInfo]}>
          <View style={styles.metaRow}>
            <Text style={[styles.category, { color: colors.secondary }]}>
              {getCustomerCategoryLabel(product.category).toUpperCase()}
            </Text>
            {product.rating > 0 || product.ratingCount > 0 ? (
              <View style={styles.ratingRow}>
                {product.rating > 0 ? (
                  <Ionicons name="star" size={15} color={colors.warning} />
                ) : null}
                <Text style={[styles.ratingText, { color: colors.textSecondary }]}>
                  {product.rating > 0 ? product.rating.toFixed(1) : ""}
                  {product.ratingCount > 0
                    ? `${product.rating > 0 ? " · " : ""}${product.ratingCount} ${
                        product.ratingCount === 1 ? "review" : "reviews"
                      }`
                    : ""}
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={[styles.title, { color: colors.textPrimary }]} accessibilityRole="header">
            {product.title}
          </Text>
          <Text style={[styles.price, { color: colors.primary }]}>
            {formatGbpFromPkr(product.price)}
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {product.description}
          </Text>

          {sizeOptions.length > 0 ? (
            <View style={styles.detailSection}>
              <View style={styles.labelRow}>
                <Text style={[styles.detailLabel, { color: colors.textPrimary }]}>
                  Select size
                </Text>
                <Text style={[styles.sizeHint, { color: colors.textSecondary }]}>
                  Required
                </Text>
              </View>
              <Text style={[styles.sizeHint, { color: colors.textSecondary }]}>
                Sizes shown in product data. Unavailable options are disabled.
              </Text>
              <View style={styles.sizeList}>
                {sizeOptions.map((size) => {
                  const isSelected = selectedSize === size;
                  const isAvailable = product.sizes.includes(size);
                  return (
                    <Pressable
                      key={size}
                      onPress={() => {
                        setSelectedSize(size);
                        setSizeError(null);
                      }}
                      disabled={!isAvailable || remainingStock === 0}
                      accessibilityRole="button"
                      accessibilityState={{
                        disabled: !isAvailable || remainingStock === 0,
                        selected: isSelected,
                      }}
                      style={[
                        styles.sizeButton,
                        {
                          backgroundColor: isSelected
                            ? colors.primary
                            : colors.surface,
                          borderColor:
                            isSelected && isAvailable
                              ? colors.primary
                              : colors.border,
                          opacity: isAvailable && remainingStock > 0 ? 1 : 0.42,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.sizeText,
                          { color: isSelected ? colors.white : colors.textPrimary },
                        ]}
                      >
                        {size}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          <View style={styles.detailSection}>
            <Text style={[styles.detailLabel, { color: colors.textPrimary }]}>
              Availability
            </Text>
            <View style={styles.stockRow}>
              <Ionicons
                name={remainingStock > 0 ? "checkmark-circle" : "close-circle"}
                size={17}
                color={remainingStock > 0 ? colors.success : colors.error}
              />
              <Text
                style={[
                  styles.stockText,
                  { color: remainingStock > 0 ? colors.success : colors.error },
                ]}
              >
                {product.stock === 0
                  ? "Currently out of stock"
                  : remainingStock > 0
                    ? `${remainingStock} remaining to add`
                    : "No additional stock available"}
              </Text>
            </View>
          </View>

          {remainingStock > 0 ? (
            <View style={styles.quantityRow}>
              <Text style={[styles.detailLabel, { color: colors.textPrimary }]}>
                Quantity
              </Text>
              <View
                style={[
                  styles.quantityStepper,
                  { borderColor: colors.border, backgroundColor: colors.background },
                ]}
              >
                <Pressable
                  onPress={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1}
                  accessibilityRole="button"
                  accessibilityLabel="Decrease quantity"
                  style={styles.quantityButton}
                >
                  <Ionicons name="remove" size={17} color={colors.textPrimary} />
                </Pressable>
                <Text style={[styles.quantity, { color: colors.textPrimary }]}>
                  {quantity}
                </Text>
                <Pressable
                  onPress={() =>
                    setQuantity((value) =>
                      Math.min(remainingStock, value + 1),
                    )
                  }
                  disabled={quantity >= remainingStock}
                  accessibilityRole="button"
                  accessibilityLabel="Increase quantity"
                  style={styles.quantityButton}
                >
                  <Ionicons name="add" size={17} color={colors.textPrimary} />
                </Pressable>
              </View>
            </View>
          ) : null}

          {sizeError ? (
            <Text style={[styles.validationText, { color: colors.error }]}>
              {sizeError}
            </Text>
          ) : null}

          <Button
            label={remainingStock === 0 ? "Out of stock" : "Add to bag"}
            onPress={handleAddToCart}
            disabled={remainingStock === 0}
            fullWidth
            size="lg"
            appearance="customer"
            icon={
              <Ionicons name="bag-handle-outline" size={18} color={colors.white} />
            }
          />

          <Button
            label={favorite ? "Saved to wishlist" : "Add to wishlist"}
            onPress={handleToggleFavorite}
            variant="outline"
            fullWidth
            size="md"
            appearance="customer"
            icon={
              <Ionicons
                name={favorite ? "heart" : "heart-outline"}
                size={18}
                color={colors.primary}
              />
            }
          />

          {actionFeedback ? (
            <Text
              style={[styles.actionFeedback, { color: colors.success }]}
              accessibilityLiveRegion="polite"
            >
              {actionFeedback}
            </Text>
          ) : null}

          <View
            style={[
              styles.specifications,
              { borderColor: colors.border, backgroundColor: colors.surface },
            ]}
          >
            <Text
              style={[styles.detailLabel, { color: colors.textPrimary }]}
              accessibilityRole="header"
            >
              Product specifications
            </Text>
            <View style={styles.specificationRow}>
              <Text style={[styles.specificationLabel, { color: colors.textSecondary }]}>
                Category
              </Text>
              <Text style={[styles.specificationValue, { color: colors.textPrimary }]}>
                {getCustomerCategoryLabel(product.category)}
              </Text>
            </View>
            <View style={styles.specificationRow}>
              <Text style={[styles.specificationLabel, { color: colors.textSecondary }]}>
                Available sizes
              </Text>
              <Text style={[styles.specificationValue, { color: colors.textPrimary }]}>
                {product.sizes.length > 0 ? product.sizes.join(", ") : "One size"}
              </Text>
            </View>
            <View style={styles.specificationRow}>
              <Text style={[styles.specificationLabel, { color: colors.textSecondary }]}>
                Stock
              </Text>
              <Text style={[styles.specificationValue, { color: colors.textPrimary }]}>
                {product.stock}
              </Text>
            </View>
          </View>
        </View>
        </View>

        {relatedProducts.length > 0 ? (
          <View style={[styles.relatedSection, isWide && styles.wideRelatedSection]}>
            <View style={styles.relatedHeading}>
              <View>
                <Text
                  style={[styles.relatedTitle, { color: colors.textPrimary }]}
                  accessibilityRole="header"
                >
                  More to explore
                </Text>
                <Text style={[styles.relatedSubtitle, { color: colors.textSecondary }]}>
                  More from {getCustomerCategoryLabel(product.category)}
                </Text>
              </View>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.relatedList}
            >
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  productId={relatedProduct.id}
                  image={relatedProduct.image}
                  title={relatedProduct.title}
                  category={relatedProduct.category}
                  price={relatedProduct.price}
                  rating={relatedProduct.rating}
                  ratingCount={relatedProduct.ratingCount}
                  stock={relatedProduct.stock}
                  cardWidth={Math.min(200, Math.max(160, (windowWidth - 60) * 0.45))}
                  sizeRequired={relatedProduct.sizes.length > 0}
                  onPress={() =>
                    router.push({
                      pathname: "/product/[id]",
                      params: { id: relatedProduct.id },
                    })
                  }
                  onFavoritePress={() => toggleFavorite(relatedProduct.id)}
                />
              ))}
            </ScrollView>
          </View>
        ) : null}
      </ScrollView>

      <Modal
        visible={isZoomed}
        transparent
        animationType="fade"
        onRequestClose={() => setIsZoomed(false)}
      >
        <View style={[styles.zoomBackdrop, { backgroundColor: colors.textPrimary }]}>
          <Pressable
            onPress={() => setIsZoomed(false)}
            style={styles.zoomClose}
            accessibilityRole="button"
            accessibilityLabel="Close enlarged product image"
          >
            <Ionicons name="close" size={22} color={colors.white} />
          </Pressable>
          <FashionImage
            source={galleryImages[activeImageIndex] ?? product.image}
            style={styles.zoomImage}
            fallbackSource={getCustomerCategoryFallback(product.category)}
            resizeMode="contain"
            fallbackIcon={isLeatherShoe ? "footsteps-outline" : "shirt-outline"}
            fallbackLabel={getCustomerCategoryLabel(product.category).toUpperCase()}
          />
          <Text style={[styles.zoomCaption, { color: colors.white }]}>
            {product.title}
          </Text>
        </View>
      </Modal>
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
  statusText: {
    marginTop: 12,
    fontSize: 14,
  },
  errorText: {
    fontWeight: "600",
    textAlign: "center",
  },
  content: {
    padding: 20,
    paddingBottom: 100,
    gap: 24,
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
  },
  wideContent: {
    paddingTop: 32,
  },
  productLayout: {
    width: "100%",
    gap: 28,
  },
  wideProductLayout: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 40,
  },
  galleryColumn: {
    width: "100%",
    gap: 8,
  },
  galleryFrame: {
    alignSelf: "center",
    borderRadius: customerRadius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    position: "relative",
  },
  galleryImage: {
    width: "100%",
    height: "100%",
  },
  imageCount: {
    position: "absolute",
    right: 12,
    bottom: 12,
    borderRadius: customerRadius.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  imageCountText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  thumbnailList: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  thumbnail: {
    width: 66,
    height: 78,
    borderWidth: 2,
    borderRadius: customerRadius.sm,
    overflow: "hidden",
  },
  thumbnailImage: {
    width: "100%",
    height: "100%",
  },
  galleryHint: {
    fontSize: 11,
    marginLeft: 2,
  },
  info: {
    width: "100%",
    gap: 14,
  },
  wideInfo: {
    flex: 1,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  category: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  ratingText: {
    fontSize: 12,
  },
  title: {
    fontSize: 30,
    lineHeight: 38,
    fontFamily: "serif",
    fontWeight: "500",
    letterSpacing: -0.5,
  },
  price: {
    fontSize: 26,
    fontWeight: "700",
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
  },
  detailSection: {
    marginTop: 6,
    gap: 9,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: "700",
  },
  sizeHint: {
    fontSize: 11,
    lineHeight: 16,
  },
  sizeList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  sizeButton: {
    minWidth: 46,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: customerRadius.sm,
    paddingHorizontal: 12,
  },
  sizeText: {
    fontSize: 13,
    fontWeight: "700",
  },
  stockRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  stockText: {
    fontSize: 13,
    fontWeight: "600",
  },
  quantityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  quantityStepper: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: customerRadius.sm,
    paddingHorizontal: 4,
  },
  quantityButton: {
    width: 38,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  quantity: {
    minWidth: 28,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "700",
  },
  validationText: {
    fontSize: 12,
    marginBottom: 2,
  },
  actionFeedback: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  specifications: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: customerRadius.md,
    padding: 16,
    gap: 13,
    marginTop: 4,
  },
  specificationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 16,
  },
  specificationLabel: {
    fontSize: 12,
  },
  specificationValue: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    textAlign: "right",
  },
  relatedSection: {
    width: "100%",
    gap: 16,
    marginTop: 12,
  },
  wideRelatedSection: {
    marginTop: 28,
  },
  relatedHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  relatedTitle: {
    fontSize: 23,
    lineHeight: 30,
    fontFamily: "serif",
    fontWeight: "600",
  },
  relatedSubtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  relatedList: {
    gap: 12,
    paddingRight: 20,
  },
  zoomBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  zoomClose: {
    position: "absolute",
    zIndex: 1,
    top: 48,
    right: 24,
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: customerRadius.pill,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  zoomImage: {
    width: "100%",
    maxWidth: 920,
    height: "78%",
  },
  zoomCaption: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 16,
  },
});
