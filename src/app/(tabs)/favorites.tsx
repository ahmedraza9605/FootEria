import { useRouter } from "expo-router";
import { useMemo } from "react";
import { FlatList, StyleSheet, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { EmptyState } from "@/components/EmptyState";
import { ProductCard } from "@/components/ProductCard";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useProducts } from "@/hooks/useProducts";
import { useFavoritesStore } from "@/store/favoritesStore";
import { Product } from "@/types/product";

export default function FavoritesScreen() {
  const router = useRouter();
  const { products } = useProducts();
  const ids = useFavoritesStore((state) => state.ids);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const { colors } = useAppTheme("customer");
  const { width: windowWidth } = useWindowDimensions();
  const columns = windowWidth > 900 ? 4 : windowWidth > 620 ? 3 : 2;
  const cardWidth =
    (Math.min(windowWidth, 1080) - 32 - (columns - 1) * 12) / columns;

  const favoriteProducts = useMemo<Product[]>(() => {
    return products.filter((product: Product) => ids.includes(product.id));
  }, [ids, products]);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <AppHeader
        title="Wishlist"
        titleAlign="left"
        appearance="customer"
      />

      {favoriteProducts.length === 0 ? (
        <View style={styles.emptyWrapper}>
          <EmptyState
            icon="heart-outline"
            title="No favorites yet"
            message="Save products you love and revisit them anytime."
            appearance="customer"
          />
        </View>
      ) : (
        <FlatList
          data={favoriteProducts}
          keyExtractor={(item) => item.id}
          numColumns={columns}
          key={columns}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, { width: "100%", maxWidth: 960, alignSelf: "center" }]}
          renderItem={({ item }) => (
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
              cardWidth={cardWidth}
              onPress={() =>
                router.push({
                  pathname: "/product/[id]",
                  params: { id: item.id },
                })
              }
              onFavoritePress={() => toggleFavorite(item.id)}
            />
          )}
        />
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
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  columnWrapper: {
    justifyContent: "flex-start",
    gap: 12,
    marginBottom: 12,
  },
});
