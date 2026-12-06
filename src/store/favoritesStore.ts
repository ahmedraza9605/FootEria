import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type FavoritesState = {
  ids: string[];
  toggleFavorite: (id: string) => void;
};

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggleFavorite: (id: string) => {
        const exists = get().ids.includes(id);
        set({
          ids: exists
            ? get().ids.filter((entry: string) => entry !== id)
            : [...get().ids, id],
        });
      },
    }),
    {
      name: "shoppingapp-favorites",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ ids: state.ids }),
    },
  ),
);
