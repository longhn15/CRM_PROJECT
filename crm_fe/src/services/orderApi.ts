import axiosInstance from './axiosInstance';
import { unwrap } from './apiHelper';
import { CreateOrderRequest, OrderListResponse, OrderResponse, OrderStatusHistoryResponse } from '../types/order';

const BASE = '/orders';

export const orderApi = {
  createOrder: (data: CreateOrderRequest) => axiosInstance.post<any>(`${BASE}`, data).then(res => unwrap<OrderResponse>(res)),
  getOrders: (page = 0, size = 20) => axiosInstance.get<any>(`${BASE}`, { params: { page, size } }).then(res => unwrap<OrderListResponse>(res)),
  getOrderById: (id: string) => axiosInstance.get<any>(`${BASE}/${id}`).then(res => unwrap<OrderResponse>(res)),
  getOrderHistories: (id: string) => axiosInstance.get<any>(`${BASE}/${id}/histories`).then(res => unwrap<OrderStatusHistoryResponse[]>(res)),
  confirmOrder: (id: string) => axiosInstance.patch<any>(`${BASE}/${id}/confirm`).then(res => unwrap<OrderResponse>(res)),
  payOrder: (id: string) => axiosInstance.patch<any>(`${BASE}/${id}/pay`).then(res => unwrap<OrderResponse>(res)),
  cancelOrder: (id: string) => axiosInstance.patch<any>(`${BASE}/${id}/cancel`).then(res => unwrap<OrderResponse>(res)),
};
