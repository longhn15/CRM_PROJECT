import axiosClient from '@/common/api/axiosClient'
import type { ApiResponse, PageResponse, PageParams } from '@/common/types/api'
import type { Order, CreateOrderRequest, OrderStatusHistory, OrderFilter } from '@/common/types/order'

export const orderApi = {
  getList: (params: OrderFilter & PageParams) =>
    axiosClient.get<ApiResponse<PageResponse<Order>>>('/orders', { params }).then(r => r.data.data!),

  getById: (id: number) =>
    axiosClient.get<ApiResponse<Order>>(`/orders/${id}`).then(r => r.data.data!),

  create: (data: CreateOrderRequest) =>
    axiosClient.post<ApiResponse<Order>>('/orders', data).then(r => r.data.data!),

  confirm: (id: number) =>
    axiosClient.patch<ApiResponse<Order>>(`/orders/${id}/confirm`).then(r => r.data.data!),

  pay: (id: number) =>
    axiosClient.patch<ApiResponse<Order>>(`/orders/${id}/pay`).then(r => r.data.data!),

  cancel: (id: number, reason: string) =>
    axiosClient.patch<ApiResponse<Order>>(`/orders/${id}/cancel`, { reason }).then(r => r.data.data!),

  getHistories: (id: number) =>
    axiosClient.get<ApiResponse<OrderStatusHistory[]>>(`/orders/${id}/histories`).then(r => r.data.data!),
}
