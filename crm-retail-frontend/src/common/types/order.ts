import { OrderStatus } from '@/common/constants/enums'

export interface OrderItem {
  id: number
  productId: number
  productName: string
  sku: string
  quantity: number
  unitPrice: number
  lineTotal: number
}

export interface Order {
  id: number
  orderCode: string
  customerId: number
  customerName: string
  createdByName: string
  promotionCode?: string
  status: OrderStatus
  subtotal: number
  discountAmount: number
  finalAmount: number
  note?: string
  items: OrderItem[]
  createdAt: string
  updatedAt: string
}

export interface CreateOrderItemRequest {
  productId: number
  quantity: number
  unitPrice: number
}

export interface CreateOrderRequest {
  customerId: number
  promotionId?: number
  items: CreateOrderItemRequest[]
  note?: string
}

export interface OrderStatusHistory {
  id: number
  fromStatus?: string
  toStatus: string
  changedByName: string
  note?: string
  createdAt: string
}

export interface OrderFilter {
  search?: string
  status?: string
  page?: number
  size?: number
}
