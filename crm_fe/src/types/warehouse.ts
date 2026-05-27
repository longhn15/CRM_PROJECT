export type GoodsReceiptStatus = 'DRAFT' | 'COMPLETED' | 'CANCELLED';

export interface GoodsReceiptItem {
  id: string;
  variantId: string;
  purchaseOrderItemId?: string;
  batchCode: string;
  expiryDate?: string;
  actualQty: number;
  unitCost: number;
}

export interface GoodsReceipt {
  id: string;
  code: string;
  purchaseOrderId?: string;
  storeId: string;
  status: GoodsReceiptStatus;
  receivedAt?: string;
  receivedBy: string;
  note?: string;
  items: GoodsReceiptItem[];
}

export interface ReceiveItemRequest {
  variantId: string;
  purchaseOrderItemId?: string;
  batchCode: string;
  expiryDate?: string;
  actualQty: number;
  unitCost: number;
}

export interface CreateGoodsReceiptRequest {
  purchaseOrderId?: string;
  storeId: string;
  note?: string;
  items: ReceiveItemRequest[];
}

export interface Inventory {
  id: string;
  storeId: string;
  variantId: string;
  batchCode: string;
  expiryDate: string;
  onHandQty: number;
  reservedQty: number;
  // Dynamic fields mapped in frontend for UI display
  variantName?: string;
  sku?: string;
  unitName?: string;
  averageCost?: number;
  estimatedValue?: number;
  storeName?: string;
}

export interface InventoryTransaction {
  id: string;
  storeId: string;
  inventoryId: string;
  variantId: string;
  qty: number;
  refId: string;
  refType: 'GRN' | 'ORDER' | 'ADJUST';
  transactionType: 'PURCHASE_IN' | 'SALE_OUT' | 'ADJUSTMENT';
  operatorId: string;
  createdAt: string;
  variantName?: string;
  sku?: string;
}

export interface GoodsReceiptListResponse {
  content: GoodsReceipt[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
