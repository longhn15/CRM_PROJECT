import { useQuery } from '@tanstack/react-query'
import { dashboardApi } from '../api/dashboard.api'

export function useDashboardSummary() {
  return useQuery({ queryKey: ['dashboard', 'summary'], queryFn: dashboardApi.getSummary, staleTime: 60_000 })
}

export function useDashboardRevenue(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['dashboard', 'revenue', startDate, endDate],
    queryFn: () => dashboardApi.getRevenue({ startDate, endDate }),
    staleTime: 60_000,
  })
}

export function useTopProducts(limit = 5) {
  return useQuery({
    queryKey: ['dashboard', 'top-products', limit],
    queryFn: () => dashboardApi.getTopProducts({ limit }),
    staleTime: 60_000,
  })
}

export function useTopCustomers(limit = 5) {
  return useQuery({
    queryKey: ['dashboard', 'top-customers', limit],
    queryFn: () => dashboardApi.getTopCustomers({ limit }),
    staleTime: 60_000,
  })
}
