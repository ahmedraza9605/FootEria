import { useProductStore } from "@/store/productStore";
import { TEMP_PRODUCTS } from "@/data/temporaryProducts";
import { useEffect, useMemo } from "react";

export function useProducts() {
  const {
    products: firestoreProducts,
    loading,
    error,
    fetchProducts,
    refresh,
    isRefreshing,
  } = useProductStore();

  useEffect(() => {
    // initial load
    fetchProducts();
  }, [fetchProducts]);

  const products = useMemo(() => {
    const firestoreIds = new Set(firestoreProducts.map(({ id }) => id));
    return [
      ...firestoreProducts,
      ...TEMP_PRODUCTS.filter(({ id }) => !firestoreIds.has(id)),
    ];
  }, [firestoreProducts]);

  return {
    products,
    temporaryProducts: TEMP_PRODUCTS,
    loading,
    error,
    fetchProducts,
    refresh,
    isRefreshing,
  };
}
