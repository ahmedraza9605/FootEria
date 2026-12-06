import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/Button";
import { FashionImage } from "@/components/FashionImage";
import { ProductCard } from "@/components/ProductCard";
import { convertPkrToGbp, formatGbp } from "@/constants/currency";
import {
  CUSTOMER_PRODUCT_CATEGORIES,
  matchesCustomerCategory,
} from "@/constants/customerProductCategories";
import {
  CUSTOMER_HERO_FALLBACK,
  CUSTOMER_HERO_IMAGE,
} from "@/constants/customerPhotography";
import { customerRadius, useAppTheme } from "@/hooks/useAppTheme";
import { useProducts } from "@/hooks/useProducts";
import { useFavoritesStore } from "@/store/favoritesStore";
import { Product } from "@/types/product";

type HomeColors = ReturnType<typeof useAppTheme>["colors"];
type FilterPanel = "filters" | "sort" | null;
type RatingThreshold = 0 | 3 | 4;
type SortOption =
  | "recommended"
  | "price-asc"
  | "price-desc"
  | "newest"
  | "highest-rated"
  | "popular";

type SearchFilters = {
  categories: string[];
  minPrice: string;
  maxPrice: string;
  sizes: string[];
  minimumRating: RatingThreshold;
};

type FilterChip = {
  id: string;
  label: string;
  onRemove: () => void;
};

const EMPTY_FILTERS: SearchFilters = {
  categories: [],
  minPrice: "",
  maxPrice: "",
  sizes: [],
  minimumRating: 0,
};

const SORT_OPTIONS: {
  value: SortOption;
  label: string;
  description?: string;
  disabled?: boolean;
}[] = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  {
    value: "newest",
    label: "Newest First",
    description: "Arrival dates are not available for these products.",
    disabled: true,
  },
  { value: "highest-rated", label: "Highest Rated" },
  {
    value: "popular",
    label: "Most Popular",
    description: "Ordered by number of reviews.",
  },
];

function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function parsePrice(value: string): number | null | undefined {
  if (!value.trim()) return null;
  const normalizedValue = value.replace(/,/g, "").trim();
  if (!normalizedValue) return undefined;
  const parsed = Number(normalizedValue);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function compareSizes(left: string, right: string): number {
  const leftNumber = Number(left);
  const rightNumber = Number(right);
  if (Number.isFinite(leftNumber) && Number.isFinite(rightNumber)) {
    return leftNumber - rightNumber;
  }

  const commonSizes = ["XS", "S", "M", "L", "XL", "XXL"];
  const leftRank = commonSizes.indexOf(left.toUpperCase());
  const rightRank = commonSizes.indexOf(right.toUpperCase());
  if (leftRank >= 0 || rightRank >= 0) {
    return (leftRank < 0 ? commonSizes.length : leftRank) -
      (rightRank < 0 ? commonSizes.length : rightRank);
  }
  return left.localeCompare(right);
}

type HomeListHeaderProps = {
  colors: HomeColors;
  searchText: string;
  onChangeSearchText: (text: string) => void;
  onSubmitSearch: () => void;
  recentSearches: string[];
  onSelectRecentSearch: (query: string) => void;
  filterChips: FilterChip[];
  activeFilterCount: number;
  onClearFilters: () => void;
  onOpenFilters: () => void;
  onOpenSort: () => void;
  sortLabel: string;
  resultTitle: string;
  resultSummary: string;
  firestoreError: string | null;
};

const HomeListHeader = memo(function HomeListHeader({
  colors,
  searchText,
  onChangeSearchText,
  onSubmitSearch,
  recentSearches,
  onSelectRecentSearch,
  filterChips,
  activeFilterCount,
  onClearFilters,
  onOpenFilters,
  onOpenSort,
  sortLabel,
  resultTitle,
  resultSummary,
  firestoreError,
}: HomeListHeaderProps) {
  const { width: screenWidth } = useWindowDimensions();

  return (
    <View style={styles.listHeader}>
      <View style={[styles.hero, screenWidth > 760 && styles.wideHero]}>
        <FashionImage
          source={CUSTOMER_HERO_IMAGE}
          style={StyleSheet.absoluteFill}
          fallbackSource={CUSTOMER_HERO_FALLBACK}
          resizeMode="cover"
          fallbackIcon="sparkles-outline"
          fallbackLabel="FootEria"
        />
        <View style={styles.heroShade} />
        <View style={styles.heroCopy}>
          <Text style={styles.heroEyebrow}>FootEria · THE LEATHER EDIT</Text>
          <Text style={styles.heroHeadline}>
            Made to move{"\n"}with intention.
          </Text>
          <Text style={styles.heroIntro}>
            Considered footwear and enduring layers, made for every day.
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.searchBar,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search" size={19} color={colors.textSecondary} />
        <TextInput
          value={searchText}
          onChangeText={onChangeSearchText}
          style={[styles.searchInput, { color: colors.textPrimary }]}
          placeholder="Search the collection"
          placeholderTextColor={colors.textSecondary}
          accessibilityLabel="Search products"
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          onSubmitEditing={onSubmitSearch}
        />
        {searchText.length > 0 ? (
          <Pressable
            onPress={() => onChangeSearchText("")}
            style={styles.clearSearchButton}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            hitSlop={8}
          >
            <Ionicons name="close-circle" size={19} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.searchActions}>
        <Pressable
          onPress={onOpenFilters}
          style={({ pressed }) => [
            styles.actionButton,
            { borderColor: colors.border, backgroundColor: colors.surface },
            pressed && styles.actionButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            activeFilterCount > 0
              ? `Filters, ${activeFilterCount} active`
              : "Open filters"
          }
        >
          <Ionicons name="options-outline" size={17} color={colors.primary} />
          <Text style={[styles.actionButtonText, { color: colors.textPrimary }]}>
            Filter
          </Text>
          {activeFilterCount > 0 ? (
            <View style={[styles.filterCountBadge, { backgroundColor: colors.primary }]}>
              <Text style={[styles.filterCountText, { color: colors.white }]}>
                {activeFilterCount}
              </Text>
            </View>
          ) : null}
        </Pressable>
        <Pressable
          onPress={onOpenSort}
          style={({ pressed }) => [
            styles.actionButton,
            { borderColor: colors.border, backgroundColor: colors.surface },
            pressed && styles.actionButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Sort products, ${sortLabel}`}
        >
          <Ionicons name="swap-vertical-outline" size={17} color={colors.primary} />
          <Text
            style={[styles.actionButtonText, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            {sortLabel}
          </Text>
        </Pressable>
      </View>

      {filterChips.length > 0 ? (
        <View style={styles.filterChipSection}>
          <View style={styles.filterChipRow}>
            {filterChips.map((chip) => (
              <Pressable
                key={chip.id}
                onPress={chip.onRemove}
                style={[
                  styles.filterChip,
                  { backgroundColor: colors.primaryMuted, borderColor: colors.border },
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${chip.label} filter`}
              >
                <Text
                  style={[styles.filterChipText, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {chip.label}
                </Text>
                <Ionicons name="close" size={13} color={colors.textSecondary} />
              </Pressable>
            ))}
          </View>
          <Pressable
            onPress={onClearFilters}
            accessibilityRole="button"
            style={styles.clearFiltersButton}
          >
            <Text style={[styles.clearFiltersText, { color: colors.primary }]}>
              Clear all filters
            </Text>
          </Pressable>
        </View>
      ) : null}

      {searchText.trim().length === 0 && recentSearches.length > 0 ? (
        <View style={styles.recentSection}>
          <Text style={[styles.recentHeading, { color: colors.textSecondary }]}>
            RECENT SEARCHES
          </Text>
          <View style={styles.recentSearchRow}>
            {recentSearches.map((query) => (
              <Pressable
                key={query}
                onPress={() => onSelectRecentSearch(query)}
                style={[
                  styles.recentSearchChip,
                  { borderColor: colors.border, backgroundColor: colors.surface },
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Search again for ${query}`}
              >
                <Ionicons name="time-outline" size={13} color={colors.textSecondary} />
                <Text
                  style={[styles.recentSearchText, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {query}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.sectionHeading}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {resultTitle}
          </Text>
          <Text style={[styles.productCount, { color: colors.textSecondary }]}>
            {resultSummary}
          </Text>
        </View>
      </View>

      {firestoreError ? (
        <Text style={[styles.catalogError, { color: colors.error }]}>
          Couldn’t refresh the online collection. Showing available products.
        </Text>
      ) : null}
    </View>
  );
});

export default function HomeScreen() {
  const router = useRouter();
  const { products, loading, error, fetchProducts, refresh, isRefreshing } =
    useProducts();
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const { colors } = useAppTheme("customer");
  const { width: windowWidth } = useWindowDimensions();
  const columns = windowWidth > 900 ? 4 : windowWidth > 620 ? 3 : 2;
  const contentWidth = Math.min(windowWidth, 1112) - 32;
  const cardWidth = (contentWidth - (columns - 1) * 12) / columns;
  const [searchText, setSearchText] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [filters, setFilters] = useState<SearchFilters>(EMPTY_FILTERS);
  const [draftFilters, setDraftFilters] =
    useState<SearchFilters>(EMPTY_FILTERS);
  const [sortOption, setSortOption] = useState<SortOption>("recommended");
  const [activePanel, setActivePanel] = useState<FilterPanel>(null);
  const isWidePanel = windowWidth > 700;
  const searchTerms = normalizeSearchText(searchText).split(" ").filter(Boolean);
  const hasSearch = searchTerms.length > 0;
  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.minPrice.trim().length > 0 ||
    filters.maxPrice.trim().length > 0 ||
    filters.sizes.length > 0 ||
    filters.minimumRating > 0;
  const activeFilterCount =
    filters.categories.length +
    Number(filters.minPrice.trim().length > 0 || filters.maxPrice.trim().length > 0) +
    filters.sizes.length +
    Number(filters.minimumRating > 0);

  const rememberSearch = useCallback((query: string) => {
    const trimmedQuery = query.trim();
    const normalizedQuery = normalizeSearchText(trimmedQuery);
    if (!normalizedQuery) return;

    setRecentSearches((current) =>
      [
        trimmedQuery,
        ...current.filter(
          (recentQuery) =>
            normalizeSearchText(recentQuery) !== normalizedQuery,
        ),
      ].slice(0, 5),
    );
  }, []);

  const handleSearchSubmit = useCallback(
    () => rememberSearch(searchText),
    [rememberSearch, searchText],
  );

  const openFilters = useCallback(() => {
    setDraftFilters({
      ...filters,
      categories: [...filters.categories],
      sizes: [...filters.sizes],
    });
    setActivePanel("filters");
  }, [filters]);

  const visibleProducts = useMemo<Product[]>(() => {
    const queryTerms = normalizeSearchText(searchText)
      .split(" ")
      .filter(Boolean);
    const minPrice = parsePrice(filters.minPrice);
    const maxPrice = parsePrice(filters.maxPrice);
    const showAllProducts =
      queryTerms.length > 0 ||
      hasActiveFilters ||
      sortOption !== "recommended";
    const filtered = products.filter((product) => {
      if (
        queryTerms.length > 0 &&
        !queryTerms.every((term) =>
          normalizeSearchText(
            `${product.title} ${product.category} ${product.description}`,
          ).includes(term),
        )
      ) {
        return false;
      }

      if (
        filters.categories.length > 0 &&
        !filters.categories.some((category) =>
          matchesCustomerCategory(product.category, category),
        )
      ) {
        return false;
      }

      const priceIsValid =
        typeof product.price === "number" && Number.isFinite(product.price);
      const priceInGbp = priceIsValid
        ? convertPkrToGbp(product.price)
        : null;
      if (
        minPrice !== null &&
        minPrice !== undefined &&
        (priceInGbp === null || priceInGbp < minPrice)
      ) {
        return false;
      }
      if (
        maxPrice !== null &&
        maxPrice !== undefined &&
        (priceInGbp === null || priceInGbp > maxPrice)
      ) {
        return false;
      }

      const availableSizes = Array.isArray(product.sizes) ? product.sizes : [];
      if (
        filters.sizes.length > 0 &&
        !filters.sizes.some((size) => availableSizes.includes(size))
      ) {
        return false;
      }

      const rating =
        typeof product.rating === "number" && Number.isFinite(product.rating)
          ? product.rating
          : 0;
      if (rating < filters.minimumRating) return false;
      if (!showAllProducts && !product.featured) return false;
      return true;
    });

    const ratingValue = (product: Product) =>
      typeof product.rating === "number" && Number.isFinite(product.rating)
        ? product.rating
        : 0;
    const reviewCount = (product: Product) =>
      typeof product.ratingCount === "number" &&
      Number.isFinite(product.ratingCount)
        ? product.ratingCount
        : 0;
    const priceValue = (product: Product) =>
      typeof product.price === "number" && Number.isFinite(product.price)
        ? product.price
        : Number.POSITIVE_INFINITY;

    return filtered.sort((left, right) => {
      switch (sortOption) {
        case "price-asc":
          return priceValue(left) - priceValue(right);
        case "price-desc":
          return priceValue(right) - priceValue(left);
        case "highest-rated":
          return (
            ratingValue(right) - ratingValue(left) ||
            reviewCount(right) - reviewCount(left)
          );
        case "popular":
          return (
            reviewCount(right) - reviewCount(left) ||
            ratingValue(right) - ratingValue(left)
          );
        case "recommended":
        case "newest":
          return Number(right.featured) - Number(left.featured);
      }
    });
  }, [filters, hasActiveFilters, products, searchText, sortOption]);

  const filterChips = useMemo<FilterChip[]>(() => {
    const chips: FilterChip[] = filters.categories.map((category) => ({
      id: `category-${category}`,
      label: category,
      onRemove: () =>
        setFilters((current) => ({
          ...current,
          categories: current.categories.filter((value) => value !== category),
        })),
    }));

    const minPrice = parsePrice(filters.minPrice);
    const maxPrice = parsePrice(filters.maxPrice);
    if (minPrice !== null || maxPrice !== null) {
      const label =
        minPrice !== null &&
        minPrice !== undefined &&
        maxPrice !== null &&
        maxPrice !== undefined
          ? `${formatGbp(minPrice)}–${formatGbp(maxPrice)}`
          : minPrice !== null && minPrice !== undefined
            ? `From ${formatGbp(minPrice)}`
            : maxPrice !== null && maxPrice !== undefined
              ? `Up to ${formatGbp(maxPrice)}`
              : "Price";
      chips.push({
        id: "price-range",
        label,
        onRemove: () =>
          setFilters((current) => ({
            ...current,
            minPrice: "",
            maxPrice: "",
          })),
      });
    }

    for (const size of filters.sizes) {
      chips.push({
        id: `size-${size}`,
        label: `Size ${size}`,
        onRemove: () =>
          setFilters((current) => ({
            ...current,
            sizes: current.sizes.filter((value) => value !== size),
          })),
      });
    }

    if (filters.minimumRating > 0) {
      chips.push({
        id: "rating",
        label: `${filters.minimumRating}+ stars`,
        onRemove: () =>
          setFilters((current) => ({ ...current, minimumRating: 0 })),
      });
    }

    return chips;
  }, [filters]);

  const sizeGroups = useMemo(
    () =>
      CUSTOMER_PRODUCT_CATEGORIES.filter(
        ({ label }) =>
          draftFilters.categories.length === 0 ||
          draftFilters.categories.includes(label),
      )
        .map(({ label }) => {
          const sizes = Array.from(
            new Set(
              products
                .filter((product) =>
                  matchesCustomerCategory(product.category, label),
                )
                .flatMap((product) =>
                  Array.isArray(product.sizes) ? product.sizes : [],
                ),
            ),
          ).sort(compareSizes);
          return { label, sizes };
        })
        .filter(({ sizes }) => sizes.length > 0),
    [draftFilters.categories, products],
  );

  const draftMinPrice = parsePrice(draftFilters.minPrice);
  const draftMaxPrice = parsePrice(draftFilters.maxPrice);
  const priceRangeError =
    draftMinPrice === undefined || draftMaxPrice === undefined
      ? "Enter a valid non-negative GBP amount."
      : draftMinPrice !== null &&
          draftMaxPrice !== null &&
          draftMinPrice > draftMaxPrice
        ? "Minimum price cannot exceed maximum price."
        : null;

  const sortLabel =
    SORT_OPTIONS.find(({ value }) => value === sortOption)?.label ??
    "Recommended";
  const resultTitle = hasSearch
    ? "Search results"
    : hasActiveFilters
      ? "Filtered pieces"
      : sortOption !== "recommended"
        ? "All pieces"
        : "Featured pieces";
  const resultSummary =
    hasSearch || hasActiveFilters || sortOption !== "recommended"
      ? `${visibleProducts.length} ${
          visibleProducts.length === 1 ? "piece" : "pieces"
        } found`
      : `${visibleProducts.length} featured styles`;

  const handleProductPress = useCallback(
    (id: string) => {
      rememberSearch(searchText);
      router.push({ pathname: "/product/[id]", params: { id } });
    },
    [rememberSearch, router, searchText],
  );

  const handleApplyFilters = useCallback(() => {
    if (priceRangeError) return;
    setFilters({
      ...draftFilters,
      categories: [...draftFilters.categories],
      sizes: [...draftFilters.sizes],
    });
    setActivePanel(null);
  }, [draftFilters, priceRangeError]);

  const handleResetDraftFilters = useCallback(() => {
    setDraftFilters({ ...EMPTY_FILTERS, categories: [], sizes: [] });
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters({ ...EMPTY_FILTERS, categories: [], sizes: [] });
  }, []);

  const renderProduct = useCallback(
    ({ item }: { item: Product }) => (
      <ProductCard
        productId={item.id}
        image={item.image}
        title={item.title}
        category={item.category}
        price={item.price}
        rating={item.rating}
        ratingCount={item.ratingCount}
        stock={item.stock}
        sizeRequired={Array.isArray(item.sizes) && item.sizes.length > 0}
        cardWidth={cardWidth}
        onPress={() => handleProductPress(item.id)}
        onFavoritePress={() => toggleFavorite(item.id)}
      />
    ),
    [cardWidth, handleProductPress, toggleFavorite],
  );

  const keyExtractor = useCallback((item: Product) => item.id, []);

  if (loading && products.length === 0) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <AppHeader title="FootEria" titleAlign="left" brand appearance="customer" />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.stateText, { color: colors.textSecondary }]}>
            Curating the collection…
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && products.length === 0) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <AppHeader title="FootEria" titleAlign="left" brand appearance="customer" />
        <View style={styles.centered}>
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
          <Button
            label="Try again"
            onPress={fetchProducts}
            style={styles.retryButton}
            appearance="customer"
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <AppHeader title="FootEria" titleAlign="left" brand appearance="customer" />
      <FlatList
        data={visibleProducts}
        renderItem={renderProduct}
        keyExtractor={keyExtractor}
        numColumns={columns}
        key={columns}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={7}
        ListHeaderComponent={
          <HomeListHeader
            colors={colors}
            searchText={searchText}
            onChangeSearchText={setSearchText}
            onSubmitSearch={handleSearchSubmit}
            recentSearches={recentSearches}
            onSelectRecentSearch={setSearchText}
            filterChips={filterChips}
            activeFilterCount={activeFilterCount}
            onClearFilters={handleClearFilters}
            onOpenFilters={openFilters}
            onOpenSort={() => setActivePanel("sort")}
            sortLabel={sortLabel}
            resultTitle={resultTitle}
            resultSummary={resultSummary}
            firestoreError={error}
          />
        }
        refreshing={isRefreshing}
        onRefresh={refresh}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="search-outline"
              size={24}
              color={colors.secondary}
            />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              {hasSearch || hasActiveFilters || sortOption !== "recommended"
                ? "No products found"
                : "No featured pieces just yet"}
            </Text>
            <Text style={[styles.emptyHint, { color: colors.textSecondary }]}>
              {hasSearch
                ? `Try another name, category, or keyword${
                    searchText.trim()
                      ? ` instead of “${searchText.trim()}”`
                      : ""
                  }.`
                : hasActiveFilters
                  ? "Try adjusting or clearing your filters."
                  : sortOption !== "recommended"
                    ? "No products are available to sort right now."
                    : "Please check back soon for our featured collection."}
            </Text>
          </View>
        }
      />
      <Modal
        visible={activePanel !== null}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setActivePanel(null)}
      >
        <View
          style={[
            styles.panelBackdrop,
            isWidePanel && styles.widePanelBackdrop,
          ]}
        >
          <Pressable
            style={styles.backdropPressable}
            onPress={() => setActivePanel(null)}
            accessibilityRole="button"
            accessibilityLabel="Close search panel"
          />
          <View
            style={[
              styles.panel,
              { backgroundColor: colors.surface },
              isWidePanel && styles.widePanel,
            ]}
          >
            <View style={styles.panelHeader}>
              <View>
                <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>
                  {activePanel === "filters" ? "Refine your search" : "Sort products"}
                </Text>
                <Text
                  style={[styles.panelSubtitle, { color: colors.textSecondary }]}
                >
                  {activePanel === "filters"
                    ? "Choose the details that matter to you."
                    : "Arrange the collection your way."}
                </Text>
              </View>
              <Pressable
                onPress={() => setActivePanel(null)}
                style={styles.closePanelButton}
                accessibilityRole="button"
                accessibilityLabel="Close panel"
              >
                <Ionicons name="close" size={20} color={colors.textPrimary} />
              </Pressable>
            </View>

            {activePanel === "filters" ? (
              <>
                <ScrollView
                  style={styles.panelScroll}
                  contentContainerStyle={styles.panelContent}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  <View style={styles.filterSection}>
                    <Text
                      style={[styles.filterSectionTitle, { color: colors.textPrimary }]}
                    >
                      Category
                    </Text>
                    <View style={styles.optionRow}>
                      {CUSTOMER_PRODUCT_CATEGORIES.map(({ label }) => {
                        const selected = draftFilters.categories.includes(label);
                        return (
                          <Pressable
                            key={label}
                            onPress={() =>
                              setDraftFilters((current) => {
                                const categories =
                                  current.categories.includes(label)
                                    ? current.categories.filter(
                                        (category) => category !== label,
                                      )
                                    : [...current.categories, label];
                                const availableSizes = new Set(
                                  products
                                    .filter(
                                      (product) =>
                                        categories.length === 0 ||
                                        categories.some((category) =>
                                          matchesCustomerCategory(
                                            product.category,
                                            category,
                                          ),
                                        ),
                                    )
                                    .flatMap((product) =>
                                      Array.isArray(product.sizes)
                                        ? product.sizes
                                        : [],
                                    ),
                                );

                                return {
                                  ...current,
                                  categories,
                                  sizes: current.sizes.filter((size) =>
                                    availableSizes.has(size),
                                  ),
                                };
                              })
                            }
                            style={[
                              styles.optionChip,
                              {
                                backgroundColor: selected
                                  ? colors.primary
                                  : colors.background,
                                borderColor: selected
                                  ? colors.primary
                                  : colors.border,
                              },
                            ]}
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                          >
                            <Text
                              style={[
                                styles.optionChipText,
                                {
                                  color: selected
                                    ? colors.white
                                    : colors.textPrimary,
                                },
                              ]}
                            >
                              {label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>

                  <View style={styles.filterSection}>
                    <Text
                      style={[styles.filterSectionTitle, { color: colors.textPrimary }]}
                    >
                      Price range
                    </Text>
                    <View style={styles.priceFields}>
                      <View style={styles.priceField}>
                        <Text
                          style={[
                            styles.fieldLabel,
                            { color: colors.textSecondary },
                          ]}
                        >
                          MINIMUM (GBP)
                        </Text>
                        <TextInput
                          value={draftFilters.minPrice}
                          onChangeText={(value) =>
                            setDraftFilters((current) => ({
                              ...current,
                              minPrice: value,
                            }))
                          }
                          style={[
                            styles.priceInput,
                            {
                              color: colors.textPrimary,
                              backgroundColor: colors.background,
                              borderColor: colors.border,
                            },
                          ]}
                          keyboardType="decimal-pad"
                          placeholder="No minimum"
                          placeholderTextColor={colors.textSecondary}
                          accessibilityLabel="Minimum price in GBP"
                        />
                      </View>
                      <View style={styles.priceField}>
                        <Text
                          style={[
                            styles.fieldLabel,
                            { color: colors.textSecondary },
                          ]}
                        >
                          MAXIMUM (GBP)
                        </Text>
                        <TextInput
                          value={draftFilters.maxPrice}
                          onChangeText={(value) =>
                            setDraftFilters((current) => ({
                              ...current,
                              maxPrice: value,
                            }))
                          }
                          style={[
                            styles.priceInput,
                            {
                              color: colors.textPrimary,
                              backgroundColor: colors.background,
                              borderColor: colors.border,
                            },
                          ]}
                          keyboardType="decimal-pad"
                          placeholder="No maximum"
                          placeholderTextColor={colors.textSecondary}
                          accessibilityLabel="Maximum price in GBP"
                        />
                      </View>
                    </View>
                    {priceRangeError ? (
                      <Text style={[styles.panelError, { color: colors.error }]}>
                        {priceRangeError}
                      </Text>
                    ) : null}
                  </View>

                  <View style={styles.filterSection}>
                    <Text
                      style={[styles.filterSectionTitle, { color: colors.textPrimary }]}
                    >
                      Available sizes
                    </Text>
                    {sizeGroups.length > 0 ? (
                      sizeGroups.map(({ label, sizes }) => (
                        <View key={label} style={styles.sizeGroup}>
                          <Text
                            style={[
                              styles.sizeGroupLabel,
                              { color: colors.textSecondary },
                            ]}
                          >
                            {label}
                          </Text>
                          <View style={styles.optionRow}>
                            {sizes.map((size) => {
                              const selected = draftFilters.sizes.includes(size);
                              return (
                                <Pressable
                                  key={`${label}-${size}`}
                                  onPress={() =>
                                    setDraftFilters((current) => {
                                      const isSelected =
                                        current.sizes.includes(size);
                                      return {
                                        ...current,
                                        sizes: isSelected
                                          ? current.sizes.filter(
                                              (value) => value !== size,
                                            )
                                          : [...current.sizes, size],
                                      };
                                    })
                                  }
                                  style={[
                                    styles.sizeChip,
                                    {
                                      backgroundColor: selected
                                        ? colors.primary
                                        : colors.background,
                                      borderColor: selected
                                        ? colors.primary
                                        : colors.border,
                                    },
                                  ]}
                                  accessibilityRole="button"
                                  accessibilityState={{ selected }}
                                >
                                  <Text
                                    style={[
                                      styles.optionChipText,
                                      {
                                        color: selected
                                          ? colors.white
                                          : colors.textPrimary,
                                      },
                                    ]}
                                  >
                                    {size}
                                  </Text>
                                </Pressable>
                              );
                            })}
                          </View>
                        </View>
                      ))
                    ) : (
                      <Text
                        style={[styles.panelHint, { color: colors.textSecondary }]}
                      >
                        No sizes are listed for this selection.
                      </Text>
                    )}
                  </View>

                  <View style={styles.filterSection}>
                    <Text
                      style={[styles.filterSectionTitle, { color: colors.textPrimary }]}
                    >
                      Customer rating
                    </Text>
                    <View style={styles.optionRow}>
                      {(
                        [
                          { value: 0, label: "All ratings" },
                          { value: 3, label: "3+ stars" },
                          { value: 4, label: "4+ stars" },
                        ] as const
                      ).map(({ value, label }) => {
                        const selected = draftFilters.minimumRating === value;
                        return (
                          <Pressable
                            key={value}
                            onPress={() =>
                              setDraftFilters((current) => ({
                                ...current,
                                minimumRating: value,
                              }))
                            }
                            style={[
                              styles.optionChip,
                              {
                                backgroundColor: selected
                                  ? colors.primary
                                  : colors.background,
                                borderColor: selected
                                  ? colors.primary
                                  : colors.border,
                              },
                            ]}
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                          >
                            <Text
                              style={[
                                styles.optionChipText,
                                {
                                  color: selected
                                    ? colors.white
                                    : colors.textPrimary,
                                },
                              ]}
                            >
                              {label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                </ScrollView>

                <View
                  style={[
                    styles.panelFooter,
                    { borderColor: colors.border },
                  ]}
                >
                  <Pressable
                    onPress={handleResetDraftFilters}
                    style={styles.resetButton}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.resetButtonText, { color: colors.primary }]}>
                      Reset
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={handleApplyFilters}
                    disabled={Boolean(priceRangeError)}
                    style={[
                      styles.applyButton,
                      {
                        backgroundColor: colors.primary,
                        opacity: priceRangeError ? 0.5 : 1,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: Boolean(priceRangeError) }}
                  >
                    <Text style={[styles.applyButtonText, { color: colors.white }]}>
                      Show results
                    </Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <ScrollView
                style={styles.panelScroll}
                contentContainerStyle={styles.sortOptionList}
                showsVerticalScrollIndicator={false}
              >
                {SORT_OPTIONS.map((option) => {
                  const selected = sortOption === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => {
                        if (option.disabled) return;
                        setSortOption(option.value);
                        setActivePanel(null);
                      }}
                      disabled={option.disabled}
                      style={[
                        styles.sortOption,
                        { borderColor: colors.border },
                        option.disabled && styles.disabledSortOption,
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{
                        selected,
                        disabled: Boolean(option.disabled),
                      }}
                    >
                      <View style={styles.sortOptionCopy}>
                        <Text
                          style={[
                            styles.sortOptionLabel,
                            {
                              color: option.disabled
                                ? colors.textSecondary
                                : colors.textPrimary,
                            },
                          ]}
                        >
                          {option.label}
                        </Text>
                        {option.description ? (
                          <Text
                            style={[
                              styles.sortOptionDescription,
                              { color: colors.textSecondary },
                            ]}
                          >
                            {option.description}
                          </Text>
                        ) : null}
                      </View>
                      {selected ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color={colors.primary}
                        />
                      ) : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
    width: "100%",
    maxWidth: 1112,
    alignSelf: "center",
  },
  listHeader: {
    paddingTop: 14,
    paddingBottom: 8,
  },
  hero: {
    height: 340,
    borderRadius: customerRadius.md,
    marginBottom: 18,
    overflow: "hidden",
  },
  wideHero: {
    height: 360,
  },
  heroShade: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(25, 20, 16, 0.3)",
  },
  heroCopy: {
    position: "absolute",
    left: 22,
    right: 22,
    bottom: 22,
    alignItems: "flex-start",
  },
  heroEyebrow: {
    color: "#F7F1E9",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 8,
  },
  heroHeadline: {
    color: "#FFFEFC",
    fontSize: 36,
    lineHeight: 40,
    fontFamily: "serif",
    fontWeight: "500",
    letterSpacing: -0.7,
  },
  heroIntro: {
    maxWidth: 340,
    color: "#F7F1E9",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 9,
    marginBottom: 13,
  },
  searchBar: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: customerRadius.sm,
    borderWidth: 1,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  clearSearchButton: {
    width: 28,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  searchActions: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 8,
  },
  actionButton: {
    flex: 1,
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: customerRadius.sm,
    paddingHorizontal: 10,
  },
  actionButtonPressed: {
    opacity: 0.75,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: "700",
  },
  filterCountBadge: {
    minWidth: 19,
    height: 19,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: customerRadius.pill,
    paddingHorizontal: 5,
  },
  filterCountText: {
    fontSize: 10,
    fontWeight: "700",
  },
  filterChipSection: {
    gap: 9,
    marginTop: 8,
  },
  filterChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  filterChip: {
    maxWidth: "100%",
    minHeight: 30,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderRadius: customerRadius.pill,
    paddingHorizontal: 10,
  },
  filterChipText: {
    maxWidth: 220,
    fontSize: 11,
    fontWeight: "600",
  },
  clearFiltersButton: {
    alignSelf: "flex-start",
    paddingVertical: 3,
  },
  clearFiltersText: {
    fontSize: 11,
    fontWeight: "700",
  },
  recentSection: {
    gap: 8,
    marginTop: 10,
  },
  recentHeading: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.4,
  },
  recentSearchRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  recentSearchChip: {
    maxWidth: "100%",
    minHeight: 30,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: customerRadius.pill,
    paddingHorizontal: 10,
  },
  recentSearchText: {
    maxWidth: 180,
    fontSize: 11,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 23,
    fontFamily: "serif",
    fontWeight: "500",
  },
  productCount: {
    fontSize: 12,
    marginTop: 6,
  },
  catalogError: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },
  columnWrapper: {
    justifyContent: "flex-start",
    gap: 14,
    marginBottom: 14,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  stateText: {
    marginTop: 10,
    fontSize: 14,
    textAlign: "center",
  },
  errorText: {
    fontWeight: "600",
    marginBottom: 16,
    textAlign: "center",
  },
  retryButton: {
    minWidth: 140,
  },
  emptyContainer: {
    paddingHorizontal: 24,
    paddingVertical: 36,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "serif",
    fontWeight: "600",
    textAlign: "center",
  },
  emptyHint: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  panelBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(25, 20, 16, 0.42)",
  },
  widePanelBackdrop: {
    justifyContent: "center",
    padding: 24,
  },
  backdropPressable: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  panel: {
    width: "100%",
    maxHeight: "82%",
    borderTopLeftRadius: customerRadius.lg,
    borderTopRightRadius: customerRadius.lg,
    overflow: "hidden",
    paddingTop: 18,
  },
  widePanel: {
    width: 560,
    maxWidth: "100%",
    maxHeight: "82%",
    alignSelf: "center",
    borderRadius: customerRadius.lg,
  },
  panelHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  panelTitle: {
    fontSize: 21,
    fontFamily: "serif",
    fontWeight: "600",
  },
  panelSubtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  closePanelButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: customerRadius.pill,
    backgroundColor: "rgba(120, 100, 80, 0.1)",
  },
  panelScroll: {
    flex: 1,
    minHeight: 0,
  },
  panelContent: {
    paddingHorizontal: 20,
    paddingBottom: 18,
    gap: 22,
  },
  filterSection: {
    gap: 11,
  },
  filterSectionTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  optionChip: {
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: customerRadius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  optionChipText: {
    fontSize: 12,
    fontWeight: "600",
  },
  priceFields: {
    flexDirection: "row",
    gap: 12,
  },
  priceField: {
    flex: 1,
    gap: 6,
  },
  fieldLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
  },
  priceInput: {
    minHeight: 42,
    borderWidth: 1,
    borderRadius: customerRadius.sm,
    paddingHorizontal: 11,
    fontSize: 13,
  },
  panelError: {
    fontSize: 11,
    lineHeight: 16,
  },
  sizeGroup: {
    gap: 8,
  },
  sizeGroupLabel: {
    fontSize: 11,
    fontWeight: "600",
  },
  sizeChip: {
    minWidth: 42,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: customerRadius.sm,
    paddingHorizontal: 10,
  },
  panelHint: {
    fontSize: 12,
  },
  panelFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  resetButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  resetButtonText: {
    fontSize: 13,
    fontWeight: "700",
  },
  applyButton: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: customerRadius.sm,
    paddingHorizontal: 14,
  },
  applyButtonText: {
    fontSize: 13,
    fontWeight: "700",
  },
  sortOptionList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sortOption: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 10,
  },
  disabledSortOption: {
    opacity: 0.7,
  },
  sortOptionCopy: {
    flex: 1,
    gap: 4,
  },
  sortOptionLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  sortOptionDescription: {
    fontSize: 11,
    lineHeight: 15,
  },
});
