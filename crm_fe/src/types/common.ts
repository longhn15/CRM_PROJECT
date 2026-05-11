export type Theme = 'light' | 'dark';

export interface AppContextType {
  sidebarCollapsed: boolean;
  currentStore?: string;
  theme: Theme;
  toggleSidebar: () => void;
  setTheme: (theme: Theme) => void;
  setCurrentStore: (storeId: string) => void;
}

export interface MenuItem {
  id: string;
  label: string;
  path: string;
  icon: string;
  badge?: number;
}

export interface NotificationOptions {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}
