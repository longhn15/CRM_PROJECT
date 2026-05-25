export type OrderStatus = 'DRAFT' | 'CONFIRMED' | 'PAID' | 'CANCELLED';

export interface OrderItem {
  id?: string;
  productId: string;
  productCode?: string;
  productName?: string;
  quantity: number;
  unitPrice?: string; // decimal as string
  lineTotal?: string;
}

export interface CreateOrderRequest {
  customerId: string;
  promotionId?: string;
  promotionCode?: string;
  note?: string;
  items: Array<{ productId: string; quantity: number }>;
}

export interface OrderResponse {
  id: string;
  orderCode: string;
  customerId: string;
  customerCode?: string;
  customerName?: string;
  promotionId?: string;
  promotionCode?: string;
  status: OrderStatus;
  subtotalAmount: string;
  discountAmount: string;
  totalAmount: string;
  note?: string;
  createdAt: string;
  updatedAt?: string;
  items: OrderItem[];
}

export interface OrderItemResponse {
  id: string;
  productId: string;
  productCode?: string;
  productName?: string;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
}

export interface OrderListResponse {
  content: OrderResponse[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface OrderStatusHistoryResponse {
  id: string;
  status: OrderStatus;
  note?: string;
  createdAt: string;
  createdBy?: string;
}

export interface ValidatePromotionResponse {
  valid: boolean;
  reason?: string;
  discountAmount?: string;
  finalAmount?: string;
}
