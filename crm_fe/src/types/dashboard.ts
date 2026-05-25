export interface DashboardSummary {
  totalCustomers: number;
  activeProducts: number;
  totalOrders: number;
  ordersToday: number;
  revenueToday: string | number; // decimal as string or numeric JSON payload
}

export interface RevenueData {
  date: string; // ISO date
  revenue: string | number;
}

export interface TopProduct {
  productId: string;
  productCode?: string;
  productName?: string;
  quantitySold: number;
  revenue: string | number;
}
