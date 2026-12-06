import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { EmptyState } from "@/components/EmptyState";
import { FashionImage } from "@/components/FashionImage";
import { ProductCard } from "@/components/ProductCard";
import {
  CUSTOMER_PRODUCT_CATEGORIES,
  getCustomerCategoryLabel,
  matchesCustomerCategory,
} from "@/constants/customerProductCategories";
import {
  CUSTOMER_CATEGORY_FALLBACKS,
  CUSTOMER_CATEGORY_IMAGES,
} from "@/constants/customerPhotography";
import { customerRadius, useAppTheme } from "@/hooks/useAppTheme";
import { useProducts } from "@/hooks/useProducts";
import { useFavoritesStore } from "@/store/favoritesStore";
import { Product } from "@/types/product";

export default function CategoriesScreen() {
  const router = useRouter();
  const { products, loading, error } = useProducts();
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const { colors } = useAppTheme("customer");
  const { width: windowWidth } = useWindowDimensions();
  const contentWidth = Math.min(windowWidth, 1080) - 32;
  const cardColumns = windowWidth > 1000 ? 3 : 1;
  const categoryCardWidth =
    (contentWidth - (cardColumns - 1) * 12) / cardColumns;
  const productColumns = windowWidth > 900 ? 4 : windowWidth > 620 ? 3 : 2;
  const productCardWidth =
    (contentWidth - (productColumns - 1) * 12) / productColumns;
  const [selectedCategory, setSelectedCategory] =
    useState<string>(CUSTOMER_PRODUCT_CATEGORIES[0].label);
  const [searchText, setSearchText] = useState("");

  const categoryProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          matchesCustomerCategory(product.category, selectedCategory) &&
          (searchText.trim().length === 0 ||
            `${product.title} ${product.description}`
              .toLowerCase()
              .includes(searchText.trim().toLowerCase())),
      ),
    [products, searchText, selectedCategory],
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <AppHeader title="Categories" titleAlign="left" appearance="customer" />
      <FlatList
        data={categoryProducts}
        keyExtractor={(item) => item.id}
        numColumns={productColumns}
        key={productColumns}
        columnWrapperStyle={styles.productRow}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            {error ? (
              <Text style={[styles.errorNotice, { color: colors.error }]}>
                Couldn’t refresh the online collection. Showing available products.
              </Text>
            ) : null}
            <Text style={[styles.heading, { color: colors.textPrimary }]}>
              Shop by category
            </Text>
            <Text style={[styles.subheading, { color: colors.textSecondary }]}>
              Find a considered piece for every occasion.
            </Text>

            <View style={[styles.categoryGrid, { width: contentWidth }]}>
              {CUSTOMER_PRODUCT_CATEGORIES.map(
                ({ label }, index) => {
                  const isSelected = selectedCategory === label;
                  const icon =
                    index === 0 ? "footsteps-outline" : "shirt-outline";

                  return (
                    <Pressable
                      key={label}
                      onPress={() => setSelectedCategory(label)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      style={[
                        styles.categoryCard,
                        { width: categoryCardWidth },
                      ]}
                    >
                      <FashionImage
                        source={CUSTOMER_CATEGORY_IMAGES[label]}
                        style={[
                          styles.categoryImage,
                          {
                            borderColor: isSelected
                              ? colors.primary
                              : "transparent",
                          },
                        ]}
                        fallbackSource={CUSTOMER_CATEGORY_FALLBACKS[label]}
                        resizeMode="cover"
                        fallbackIcon={icon}
                        fallbackLabel={label.toUpperCase()}
                      >
                        <View style={styles.categoryShade} />
                        <View style={styles.categoryOverlay}>
                          <View style={styles.categoryCopy}>
                            <Text style={styles.categoryLabel} numberOfLines={2}>
                              {label}
                            </Text>
                          </View>
                          <View style={styles.categoryArrow}>
                            <Ionicons
                              name={isSelected ? "checkmark" : "arrow-forward"}
                              size={17}
                              color={colors.textPrimary}
                            />
                          </View>
                        </View>
                      </FashionImage>
                    </Pressable>
                  );
                },
              )}
            </View>

            <Text style={[styles.productsHeading, { color: colors.textPrimary }]}>
              {getCustomerCategoryLabel(selectedCategory)}
            </Text>
            <View
              style={[
                styles.searchBar,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Ionicons name="search" size={18} color={colors.textSecondary} />
              <TextInput
                value={searchText}
                onChangeText={setSearchText}
                style={[styles.searchInput, { color: colors.textPrimary }]}
                placeholder="Search this collection"
                placeholderTextColor={colors.textSecondary}
                accessibilityLabel="Search this category"
                returnKeyType="search"
              />
            </View>
            <Text style={[styles.resultCount, { color: colors.textSecondary }]}>
              {categoryProducts.length}{" "}
              {categoryProducts.length === 1 ? "piece" : "pieces"}
            </Text>
          </View>
        }
        renderItem={({ item }: { item: Product }) => (
          <ProductCard
            productId={item.id}
            image={item.image}
            title={item.title}
            category={item.category}
            price={item.price}
            rating={item.rating}
            ratingCount={item.ratingCount}
            stock={item.stock}
            sizeRequired={item.sizes.length > 0}
            cardWidth={productCardWidth}
            onPress={() =>
              router.push({ pathname: "/product/[id]", params: { id: item.id } })
            }
            onFavoritePress={() => toggleFavorite(item.id)}
          />
        )}
        ListEmptyComponent={
          loading ? (
            <View style={styles.status}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : error ? (
            <Text style={[styles.statusText, { color: colors.error }]}>{error}</Text>
          ) : (
            <EmptyState
              icon="shirt-outline"
              title="No products found"
              message="Try another search or choose a different category."
              appearance="customer"
            />
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 100,
    width: "100%",
    maxWidth: 1112,
    alignSelf: "center",
  },
  listHeader: {
    paddingTop: 18,
  },
  errorNotice: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 16,
  },
  heading: {
    fontSize: 28,
    fontFamily: "serif",
    fontWeight: "500",
  },
  subheading: {
    fontSize: 14,
    marginTop: 6,
    marginBottom: 24,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  categoryCard: {
    height: 245,
    borderRadius: customerRadius.md,
    overflow: "hidden",
  },
  categoryShade: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(25, 20, 16, 0.18)",
  },
  categoryOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: 92,
    paddingHorizontal: 16,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(25, 20, 16, 0.58)",
  },
  categoryCopy: {
    flex: 1,
    gap: 5,
    paddingRight: 12,
  },
  categoryLabel: {
    color: "#FFFEFC",
    fontSize: 20,
    fontFamily: "serif",
    fontWeight: "500",
    lineHeight: 25,
  },
  categoryImage: {
    width: "100%",
    height: "100%",
    borderRadius: customerRadius.md,
    borderWidth: 2,
  },
  categoryArrow: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: customerRadius.pill,
    backgroundColor: "#F6F2EC",
  },
  productsHeading: {
    fontSize: 23,
    fontFamily: "serif",
    fontWeight: "500",
    marginTop: 34,
    marginBottom: 16,
  },
  searchBar: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderRadius: 4,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 11,
  },
  resultCount: {
    fontSize: 12,
    marginTop: 12,
    marginBottom: 12,
  },
  productRow: {
    justifyContent: "flex-start",
    gap: 12,
    marginBottom: 12,
  },
  status: {
    paddingVertical: 24,
    alignItems: "center",
  },
  statusText: {
    paddingVertical: 24,
    textAlign: "center",
  },
});
