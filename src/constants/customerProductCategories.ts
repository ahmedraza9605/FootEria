export const ALL_PRODUCTS_CATEGORY = "All";

export const CUSTOMER_PRODUCT_CATEGORIES = [
  {
    label: "Men's Leather Shoes",
    firestoreCategory: "Men's Leather Shoes",
  },
  {
    label: "Men's Jackets",
    firestoreCategory: "Men's Jackets",
  },
  {
    label: "Women's Jackets",
    firestoreCategory: "Women's Jackets",
  },
] as const;

export const CUSTOMER_CATEGORY_FILTERS = [
  ALL_PRODUCTS_CATEGORY,
  ...CUSTOMER_PRODUCT_CATEGORIES.map(({ label }) => label),
];

export function getCustomerCategoryLabel(category: string): string {
  const normalizedCategory = category.trim().toLowerCase();
  const matchingCategory = CUSTOMER_PRODUCT_CATEGORIES.find(
    ({ label, firestoreCategory }) =>
      label.toLowerCase() === normalizedCategory ||
      firestoreCategory.toLowerCase() === normalizedCategory,
  );

  return matchingCategory?.label ?? category;
}

export function matchesCustomerCategory(
  productCategory: string,
  selectedCategory: string,
): boolean {
  if (selectedCategory === ALL_PRODUCTS_CATEGORY) {
    return true;
  }

  return (
    getCustomerCategoryLabel(productCategory) ===
    getCustomerCategoryLabel(selectedCategory)
  );
}
