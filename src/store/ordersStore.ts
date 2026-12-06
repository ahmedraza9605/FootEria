import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type OrderItem = {
  id: string;
  title: string;
  price: number;
  quantity: number;
  image: { uri: string };
  size?: string;
};

export type Order = {
  id: string;
  customerUid: string;
  orderNumber: string;
  customerName: string;
  phoneNumber: string;
  address: string;
  city: string;
  postalCode: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
};

type OrdersState = {
  orders: Order[];
  isHydrated: boolean;
  addOrder: (order: Order) => void;
  setOrders: (orders: Order[]) => void;
  setHydrated: (value: boolean) => void;
};

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],
      isHydrated: false,
      addOrder: (order) =>
        set((state) => ({ orders: [order, ...state.orders] })),
      setOrders: (orders) => set({ orders }),
      setHydrated: (value) => set({ isHydrated: value }),
    }),
    {
      name: "shoppingapp-orders",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ orders: state.orders }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
