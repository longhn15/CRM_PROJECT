import {
  CreateSupplierRequest,
  Supplier,
  SupplierListResponse,
  UpdateSupplierRequest,
  CreatePurchaseOrderRequest,
  PurchaseOrder,
  PurchaseOrderListResponse,
  ReceivePurchaseOrderRequest,
  UpdatePurchaseOrderRequest
} from '../types/procurement';
import axiosInstance from './axiosInstance';

const SUPPLIERS_API_URL = '/suppliers';
const PO_API_URL = '/purchase-orders';

export const procurementApi = {
  // Suppliers APIs
  getSupplierById: (id: string) => {
    return axiosInstance.get<any>(`${SUPPLIERS_API_URL}/${id}`).then(res => res.data.data as Supplier);
  },

  createSupplier: (data: CreateSupplierRequest) => {
    return axiosInstance.post<any>(`${SUPPLIERS_API_URL}`, data).then(res => res.data.data as Supplier);
  },

  updateSupplier: (id: string, data: UpdateSupplierRequest) => {
    return axiosInstance.put<any>(`${SUPPLIERS_API_URL}/${id}`, data).then(res => res.data.data as Supplier);
  },

  deleteSupplier: (id: string) => {
    return axiosInstance.delete<any>(`${SUPPLIERS_API_URL}/${id}`).then(res => res.data.data);
  },

  restoreSupplier: (id: string) => {
    return axiosInstance.post<any>(`${SUPPLIERS_API_URL}/${id}/restore`).then(res => res.data.data as Supplier);
  },

  searchSuppliers: (params: {
    keyword?: string;
    status?: string;
    supplierGroupId?: string;
    province?: string;
    district?: string;
    ward?: string;
    includeDeleted?: boolean;
    page?: number;
    size?: number;
  }) => {
    return axiosInstance.get<any>(`${SUPPLIERS_API_URL}/search`, { params }).then(res => res.data.data as SupplierListResponse);
  },

  getAllSuppliers: () => {
    return axiosInstance.get<any>(`${SUPPLIERS_API_URL}`).then(res => res.data.data as Supplier[]);
  },

  // Purchase Orders APIs
  getPurchaseOrderById: (id: string) => {
    return axiosInstance.get<any>(`${PO_API_URL}/${id}`).then(res => res.data.data as PurchaseOrder);
  },

  createPurchaseOrder: (data: CreatePurchaseOrderRequest) => {
    return axiosInstance.post<any>(`${PO_API_URL}`, data).then(res => res.data.data as PurchaseOrder);
  },

  updatePurchaseOrder: (id: string, data: UpdatePurchaseOrderRequest) => {
    return axiosInstance.put<any>(`${PO_API_URL}/${id}`, data).then(res => res.data.data as PurchaseOrder);
  },

  receivePurchaseOrder: (id: string, data: ReceivePurchaseOrderRequest) => {
    return axiosInstance.post<any>(`${PO_API_URL}/${id}/receive`, data).then(res => res.data.data as PurchaseOrder);
  },

  cancelPurchaseOrder: (id: string) => {
    return axiosInstance.post<any>(`${PO_API_URL}/${id}/cancel`).then(res => res.data.data as PurchaseOrder);
  },

  placePurchaseOrder: (id: string) => {
    return axiosInstance.post<any>(`${PO_API_URL}/${id}/place`).then(res => res.data.data as PurchaseOrder);
  },

  searchPurchaseOrders: (params: {
    keyword?: string;
    storeId?: string;
    supplierId?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    size?: number;
  }) => {
    return axiosInstance.get<any>(`${PO_API_URL}/search`, { params }).then(res => res.data.data as PurchaseOrderListResponse);
  },
};
