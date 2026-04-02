import axiosClient from '@/common/api/axiosClient'
import type { ApiResponse } from '@/common/types/api'

export interface DashboardSummary {
  totalRevenue: number
  totalOrders: number
  totalCustomers: number
  totalProducts: number
  revenueGrowth: number
  orderGrowth: number
}

export interface RevenueData {
  date: string
  revenue: number
  orders: number
}

export interface TopProduct {
  productId: number
  productName: string
  sku: string
  totalQuantity: number
  totalRevenue: number
}

export interface TopCustomer {
  customerId: number
  customerName: string
  totalOrders: number
  totalSpent: number
}

export const dashboardApi = {
  getSummary: () =>
    axiosClient.get<ApiResponse<DashboardSummary>>('/dashboard/summary').then(r => r.data.data!),

  getRevenue: (params: { startDate: string; endDate: string }) =>
    axiosClient.get<ApiResponse<RevenueData[]>>('/dashboard/revenue', { params }).then(r => r.data.data!),

  getTopProducts: (params: { limit?: number } = {}) =>
    axiosClient.get<ApiResponse<TopProduct[]>>('/dashboard/top-products', { params }).then(r => r.data.data!),

  getTopCustomers: (params: { limit?: number } = {}) =>
    axiosClient.get<ApiResponse<TopCustomer[]>>('/dashboard/top-customers', { params }).then(r => r.data.data!),
}
