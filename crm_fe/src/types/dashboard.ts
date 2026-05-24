export interface DashboardSummary {
  totalCustomers: number;
  activeProducts: number;
  totalOrders: number;
  ordersToday: number;
  revenueToday: string; // decimal as string
}

export interface RevenueData {
  date: string; // ISO date
  revenue: string;
}

export interface TopProduct {
  productId: string;
  productCode?: string;
  productName?: string;
  quantitySold: number;
  revenue: string;
}
