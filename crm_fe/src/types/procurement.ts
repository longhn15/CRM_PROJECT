export type SupplierStatus = 'ACTIVE' | 'INACTIVE' | 'BLACKLISTED';

export interface Supplier {
  id: string;
  code: string;
  name: string;
  supplierGroupId?: string;
  taxCode?: string;

  // Contact
  contactName?: string;
  phone?: string;
  email?: string;
  website?: string;

  // Address
  addressLine?: string;
  ward?: string;
  district?: string;
  province?: string;

  // Financials
  bankName?: string;
  bankAccountNo?: string;
  bankAccountName?: string;
  currencyCode: string;

  // Admin
  status: SupplierStatus;
  note?: string;
  createdAt: string;
  createdBy?: string;
  updatedAt: string;
  updatedBy?: string;
  deletedAt?: string;
  deletedBy?: string;
}

export interface CreateSupplierRequest {
  code: string;
  name: string;
  supplierGroupId?: string;
  taxCode?: string;
  contactName?: string;
  phone?: string;
  email?: string;
  website?: string;
  addressLine?: string;
  ward?: string;
  district?: string;
  province?: string;
  bankName?: string;
  bankAccountNo?: string;
  bankAccountName?: string;
  currencyCode: string;
  status: SupplierStatus;
  note?: string;
}

export interface UpdateSupplierRequest {
  name: string;
  supplierGroupId?: string;
  taxCode?: string;
  contactName?: string;
  phone?: string;
  email?: string;
  website?: string;
  addressLine?: string;
  ward?: string;
  district?: string;
  province?: string;
  bankName?: string;
  bankAccountNo?: string;
  bankAccountName?: string;
  currencyCode: string;
  status: SupplierStatus;
  note?: string;
}

export interface SupplierListResponse {
  content: Supplier[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export type PurchaseOrderStatus = 'DRAFT' | 'ORDERED' | 'PARTIALLY_RECEIVED' | 'COMPLETED' | 'CANCELLED' | 'RETURNED';

export interface PurchaseOrderItem {
  id: string;
  variantId: string;
  variantNameSnapshot: string;
  skuSnapshot: string;
  unitName?: string;
  orderedQty: number;
  receivedQty: number;
  unitCost: number;
  discountRate: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  lineTotal: number;
  createdAt: string;
  createdBy?: string;
}

export interface PurchaseOrder {
  id: string;
  code: string;
  supplierId: string;
  supplierName: string;
  supplierCode: string;
  storeId: string;
  storeName: string;
  storeCode: string;
  status: PurchaseOrderStatus;
  orderDate: string;
  expectedDeliveryDate?: string;
  receivedAt?: string;
  subtotalAmount: number;
  discountAmount: number;
  taxAmount: number;
  shippingFee: number;
  finalAmount: number;
  paymentTermDays: number;
  note?: string;
  items: PurchaseOrderItem[];
  createdAt: string;
  createdBy?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface CreatePurchaseOrderItemRequest {
  variantId: string;
  orderedQty: number;
  unitCost: number;
  discountRate?: number;
  taxRate?: number;
}

export interface CreatePurchaseOrderRequest {
  code?: string;
  supplierId: string;
  storeId: string;
  orderDate: string;
  expectedDeliveryDate?: string;
  paymentTermDays?: number;
  discountAmount?: number;
  shippingFee?: number;
  note?: string;
  items: CreatePurchaseOrderItemRequest[];
}

export interface UpdatePurchaseOrderRequest {
  supplierId: string;
  storeId: string;
  orderDate: string;
  expectedDeliveryDate?: string;
  paymentTermDays?: number;
  discountAmount?: number;
  shippingFee?: number;
  note?: string;
  items: CreatePurchaseOrderItemRequest[];
}

export interface ReceivePurchaseOrderItemRequest {
  itemId: string;
  receivedQty: number;
}

export interface ReceivePurchaseOrderRequest {
  items: ReceivePurchaseOrderItemRequest[];
}

export interface PurchaseOrderListResponse {
  content: PurchaseOrder[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
