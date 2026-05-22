// Customer Types
export type CustomerStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'DELETED';
export type CustomerType = 'INDIVIDUAL' | 'BUSINESS' | 'WHOLESALE';
export type GenderCode = 'MALE' | 'FEMALE' | 'OTHER';

export interface Customer {
  id: string;
  code?: string;
  customerCode: string;
  fullName: string;
  email?: string;
  phone?: string;
  phoneNumber?: string;
  genderCode?: GenderCode;
  dob?: string;
  customerType: CustomerType;
  companyName?: string;
  taxNumber?: string;
  address?: string;
  city?: string;
  province?: string;
  country?: string;
  postalCode?: string;
  totalSpent: number;
  totalOrders: number;
  lastPurchaseAt?: string;
  preferredContactMethod?: string;
  status: CustomerStatus;
  notes?: string;
  createdAt: string;
  createdBy?: string;
  updatedAt: string;
  updatedBy?: string;
  addresses?: CustomerAddress[];
}

export interface CustomerAddress {
  id: string;
  customerId: string;
  recipientName?: string;
  phone?: string;
  addressLine?: string;
  ward?: string;
  district?: string;
  province?: string;
  isDefault?: boolean;
  createdAt?: string;
  createdBy?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface CreateCustomerRequest {
  fullName: string;
  email?: string;
  phone?: string;
  genderCode?: GenderCode;
  dob?: string;
  addresses?: CustomerAddress[];
}

export interface UpdateCustomerRequest {
  fullName?: string;
  email?: string;
  phone?: string;
  genderCode?: GenderCode;
  dob?: string;
  status?: CustomerStatus;
  addresses?: CustomerAddress[];
}

export interface CustomerSearchRequest {
  keyword?: string;
  customerType?: string;
  status?: string;
  includeDeleted?: boolean;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: string;
}

export interface CustomerListResponse {
  content: Customer[];
  totalPages: number;
  totalElements: number;
  currentPage: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface CustomerStatistics {
  totalCustomers: number;
  activeCustomers: number;
  inactiveCustomers: number;
  suspendedCustomers: number;
}
