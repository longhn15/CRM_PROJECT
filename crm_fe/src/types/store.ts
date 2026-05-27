export type StoreType = 'MAIN_STORE' | 'BRANCH';

export type StoreStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'CLOSED' | 'DELETED';

export interface Store {
  id: string;
  code: string;
  name: string;
  type: StoreType;
  phone?: string;
  email?: string;
  addressLine?: string;
  ward?: string;
  district?: string;
  province?: string;
  status: StoreStatus;
  openedAt: string; // "HH:mm:ss" or similar formatted time
  closedAt: string; // "HH:mm:ss" or similar formatted time
  createdAt: string;
  createdBy?: string;
  updatedAt: string;
  updatedBy?: string;
  deletedAt?: string;
  deletedBy?: string;
}

export interface CreateStoreRequest {
  code: string;
  name: string;
  type: StoreType;
  phone?: string;
  email?: string;
  addressLine?: string;
  ward?: string;
  district?: string;
  province?: string;
  status?: StoreStatus;
  openedAt: string; // "HH:mm" format
  closedAt: string; // "HH:mm" format
}

export interface UpdateStoreRequest {
  name: string;
  type: StoreType;
  phone?: string;
  email?: string;
  addressLine?: string;
  ward?: string;
  district?: string;
  province?: string;
  status: StoreStatus;
  openedAt: string; // "HH:mm" format
  closedAt: string; // "HH:mm" format
}

export interface StoreListResponse {
  content: Store[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export type AssignmentStatus = 'ACTIVE' | 'INACTIVE' | 'MOVED';

export interface StoreAssignment {
  id: string;
  storeId: string;
  storeCode: string;
  storeName: string;
  staffId: string;
  staffName: string;
  employeeCode: string;
  position?: string;
  joinedAt?: string; // yyyy-MM-dd
  leftAt?: string; // yyyy-MM-dd
  status: AssignmentStatus;
  createdAt: string;
  createdBy?: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface CreateAssignmentRequest {
  storeId: string;
  staffId: string;
  joinedAt?: string; // yyyy-MM-dd
  leftAt?: string; // yyyy-MM-dd
  status?: AssignmentStatus;
}

export interface UpdateAssignmentRequest {
  joinedAt?: string; // yyyy-MM-dd
  leftAt?: string; // yyyy-MM-dd
  status?: AssignmentStatus;
}

export type StoreVariantStatus = 'ACTIVE' | 'INACTIVE';

export interface StoreVariant {
  id: string;
  storeId: string;
  storeName: string;
  storeCode: string;
  productId: string;
  productName: string;
  productCode: string;
  variantId: string;
  variantSku: string;
  variantName: string;
  status: StoreVariantStatus;
  isSellable: boolean;
  isDisplayed: boolean;
  reorderPoint: number;
  safetyStock: number;
  createdAt: string;
  createdBy?: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface AssignVariantItem {
  variantId: string;
  productId: string;
  isSellable: boolean;
  isDisplayed: boolean;
  reorderPoint: number;
  safetyStock: number;
}

export interface AssignVariantsRequest {
  items: AssignVariantItem[];
}

export interface UpdateStoreVariantRequest {
  status?: StoreVariantStatus;
  isSellable?: boolean;
  isDisplayed?: boolean;
  reorderPoint?: number;
  safetyStock?: number;
}

export type StoreVariantPriceStatus = 'DRAFT' | 'APPROVED' | 'DISABLED';

export interface StoreVariantPrice {
  id: string;
  storeId: string;
  storeName: string;
  variantId: string;
  variantName: string;
  variantSku: string;
  sellingPrice: number;
  currency: string;
  startAt: string;
  endAt?: string;
  status: StoreVariantPriceStatus;
  createdAt: string;
  createdBy?: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface StoreVariantPriceRequest {
  sellingPrice: number;
  currency?: string;
  startAt: string;
  endAt?: string;
  status?: StoreVariantPriceStatus;
}

