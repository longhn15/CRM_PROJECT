import axiosClient from '@/common/api/axiosClient'
import type { ApiResponse, PageResponse } from '@/common/types/api'
import type { Customer, CreateCustomerRequest, UpdateCustomerRequest, CustomerFilter } from '@/common/types/customer'

export const customerApi = {
  getAll: (params: CustomerFilter) =>
    axiosClient.get<ApiResponse<PageResponse<Customer>>>('/customers', { params }),

  getById: (id: number) =>
    axiosClient.get<ApiResponse<Customer>>(`/customers/${id}`),

  create: (data: CreateCustomerRequest) =>
    axiosClient.post<ApiResponse<Customer>>('/customers', data),

  update: (id: number, data: UpdateCustomerRequest) =>
    axiosClient.put<ApiResponse<Customer>>(`/customers/${id}`, data),

  changeStatus: (id: number, status: string) =>
    axiosClient.patch(`/customers/${id}/status`, { status }),

  getOrders: (id: number, params: { page?: number; size?: number }) =>
    axiosClient.get(`/customers/${id}/orders`, { params }),
}
