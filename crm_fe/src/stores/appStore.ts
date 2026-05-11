import { create } from 'zustand';
import type { Theme } from '../types/common';

interface AppStore {
  sidebarCollapsed: boolean;
  currentStore: string | null;
  theme: Theme;

  // Actions
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setCurrentStore: (storeId: string) => void;
  setTheme: (theme: Theme) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  sidebarCollapsed: false,
  currentStore: null,
  theme: 'light',

  toggleSidebar: () =>
    set((state) => ({
      sidebarCollapsed: !state.sidebarCollapsed,
    })),

  setSidebarCollapsed: (collapsed) =>
    set({
      sidebarCollapsed: collapsed,
    }),

  setCurrentStore: (storeId) =>
    set({
      currentStore: storeId,
    }),

  setTheme: (theme) =>
    set({
      theme,
    }),
}));
