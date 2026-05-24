import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../services/dashboardApi';
import { queryKeys } from '../services/query/queryKeys';

export const useDashboardSummary = () => {
  return useQuery({
    queryKey: queryKeys.analyticsOverview(),
    queryFn: () => dashboardApi.getSummary(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useRevenue = (days = 7) => {
  return useQuery({
    queryKey: [...queryKeys.analyticsOverview(), 'revenue', days],
    queryFn: () => dashboardApi.getRevenue(days),
    staleTime: 1000 * 60 * 5,
  });
};

export const useTopProducts = (limit = 5) => {
  return useQuery({
    queryKey: [...queryKeys.analyticsOverview(), 'top-products', limit],
    queryFn: () => dashboardApi.getTopProducts(limit),
    staleTime: 1000 * 60 * 5,
  });
};
