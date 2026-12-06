import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CartItem = {
  id: string;
  title: string;
  price: number;
  image: { uri: string };
  quantity: number;
  size?: string;
  stock?: number;
};

export function getCartItemKey(item: Pick<CartItem, "id" | "size">): string {
  return JSON.stringify([item.id, item.size ?? null]);
}

export function getProductCartQuantity(items: CartItem[], productId: string): number {
  return items
    .filter((item) => item.id === productId)
    .reduce((sum, item) => sum + item.quantity, 0);
}

type CartState = {
  items: CartItem[];
  isHydrated: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (itemKey: string) => void;
  increaseQuantity: (itemKey: string) => void;
  decreaseQuantity: (itemKey: string) => void;
  clearCart: () => void;
  setHydrated: (value: boolean) => void;
};

export const DELIVERY_FEE = 250;
export const FREE_SHIPPING_THRESHOLD = 5000;

const roundCurrency = (value: number) => Number(value.toFixed(2));

// Pure derivation from `items` — the single source of truth. Consumers call
// this directly from `items` (e.g. via useMemo keyed on `items`) instead of
// caching item count/subtotal/total as separately-read store getters, which
// is what let the cart summary and the underlying items silently drift apart.
export function calculateCartTotals(items: CartItem[]) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );
  const deliveryFee =
    items.length > 0 && subtotal < FREE_SHIPPING_THRESHOLD ? DELIVERY_FEE : 0;
  const total = roundCurrency(subtotal + deliveryFee);
  return { itemCount, subtotal, deliveryFee, total };
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isHydrated: false,
      addItem: (item) =>
        set((state) => {
          const itemKey = getCartItemKey(item);
          const existing = state.items.find(
            (entry) => getCartItemKey(entry) === itemKey,
          );
          if (existing) {
            return {
              items: state.items.map((entry) =>
                getCartItemKey(entry) === itemKey
                  ? { ...entry, quantity: entry.quantity + item.quantity }
                  : entry,
              ),
            };
          }
          return { items: [...state.items, item] };
        }),
      removeItem: (itemKey) =>
        set((state) => ({
          items: state.items.filter(
            (entry) => getCartItemKey(entry) !== itemKey,
          ),
        })),
      increaseQuantity: (itemKey) =>
        set((state) => {
          const target = state.items.find(
            (entry) => getCartItemKey(entry) === itemKey,
          );
          if (
            !target ||
            (target.stock !== undefined &&
              getProductCartQuantity(state.items, target.id) >= target.stock)
          ) {
            return state;
          }
          return {
            items: state.items.map((entry) =>
              getCartItemKey(entry) === itemKey
                ? { ...entry, quantity: entry.quantity + 1 }
                : entry,
            ),
          };
        }),
      decreaseQuantity: (itemKey) =>
        set((state) => ({
          items: state.items
            .map((entry) =>
              getCartItemKey(entry) === itemKey
                ? { ...entry, quantity: entry.quantity - 1 }
                : entry,
            )
            .filter((entry) => entry.quantity > 0),
        })),
      clearCart: () => set({ items: [] }),
      setHydrated: (value) => set({ isHydrated: value }),
    }),
    {
      name: "shoppingapp-cart",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
