import axiosInstance from './axiosInstance';
import { unwrap } from './apiHelper';
import { DashboardSummary, RevenueData, TopProduct } from '../types/dashboard';

const BASE = '/dashboard';

export const dashboardApi = {
  getSummary: () => axiosInstance.get<any>(`/api/v1${BASE}/summary`).then(res => unwrap<DashboardSummary>(res)),
  getRevenue: (days = 7) => axiosInstance.get<any>(`/api/v1${BASE}/revenue`, { params: { days } }).then(res => unwrap<RevenueData[]>(res)),
  getTopProducts: (limit = 5) => axiosInstance.get<any>(`/api/v1${BASE}/top-products`, { params: { limit } }).then(res => unwrap<TopProduct[]>(res)),
};
