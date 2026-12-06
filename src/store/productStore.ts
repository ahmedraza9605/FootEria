import * as productService from "@/services/productService";
import { Product, ProductWriteInput } from "@/types/product";
import { create } from "zustand";

function getErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

type ProductState = {
  products: Product[];
  loading: boolean;
  error: string | null;
  isRefreshing: boolean;
  fetchProducts: () => Promise<void>;
  refresh: () => Promise<void>;
  createProduct: (input: ProductWriteInput) => Promise<Product>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  clearError: () => void;
};

export const useProductStore = create<ProductState>((set) => ({
  products: [],
  loading: false,
  error: null,
  isRefreshing: false,
  fetchProducts: async () => {
    set({ loading: true, error: null });
    try {
      const data = await productService.fetchProducts();
      set({ products: data, loading: false });
    } catch (err: unknown) {
      set({
        error: getErrorMessage(err, "Failed to load products"),
        loading: false,
      });
    }
  },
  refresh: async () => {
    set({ isRefreshing: true, error: null });
    try {
      const data = await productService.fetchProducts();
      set({ products: data, isRefreshing: false });
    } catch (err: unknown) {
      set({
        error: getErrorMessage(err, "Failed to refresh"),
        isRefreshing: false,
      });
    }
  },
  createProduct: async (input) => {
    const product = await productService.createProduct(input);
    set((state) => ({
      products: [product, ...state.products.filter((entry) => entry.id !== product.id)],
    }));
    return product;
  },
  updateProduct: async (product) => {
    await productService.updateProduct(product);
    set((state) => ({
      products: state.products.map((entry) =>
        entry.id === product.id ? product : entry,
      ),
    }));
  },
  deleteProduct: async (id) => {
    await productService.deleteProduct(id);
    set((state) => ({
      products: state.products.filter((product) => product.id !== id),
    }));
  },
  clearError: () => set({ error: null }),
}));
