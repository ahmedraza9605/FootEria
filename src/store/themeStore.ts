import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ThemeMode = "light" | "dark";

type ThemeState = {
  mode: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: "light",
      isDark: false,
      toggleTheme: () => {
        const nextMode = get().mode === "light" ? "dark" : "light";
        set({ mode: nextMode, isDark: nextMode === "dark" });
      },
      setTheme: (mode: ThemeMode) => set({ mode, isDark: mode === "dark" }),
    }),
    {
      name: "shoppingapp-theme",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ mode: state.mode }),
    },
  ),
);
