import {
  GoodsReceipt,
  CreateGoodsReceiptRequest,
  Inventory,
  InventoryTransaction,
  GoodsReceiptListResponse
} from '../types/warehouse';
import axiosInstance from './axiosInstance';

const GR_API_URL = '/goods-receipts';
const INV_API_URL = '/inventories';

export const warehouseApi = {
  createDraft: (data: CreateGoodsReceiptRequest) => {
    return axiosInstance.post<any>(`${GR_API_URL}`, data).then(res => res.data.data as GoodsReceipt);
  },

  confirmReceipt: (id: string) => {
    return axiosInstance.post<any>(`${GR_API_URL}/${id}/confirm`).then(res => res.data.data as GoodsReceipt);
  },

  cancelReceipt: (id: string) => {
    return axiosInstance.post<any>(`${GR_API_URL}/${id}/cancel`).then(res => res.data.data as GoodsReceipt);
  },

  updateDraft: (id: string, data: CreateGoodsReceiptRequest) => {
    return axiosInstance.put<any>(`${GR_API_URL}/${id}`, data).then(res => res.data.data as GoodsReceipt);
  },

  getGoodsReceiptById: (id: string) => {
    return axiosInstance.get<any>(`${GR_API_URL}/${id}`).then(res => res.data.data as GoodsReceipt);
  },

  searchGoodsReceipts: (params: {
    keyword?: string;
    storeId?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    size?: number;
  }) => {
    return axiosInstance.get<any>(`${GR_API_URL}/search`, { params }).then(res => res.data.data as GoodsReceiptListResponse);
  },

  getAllGoodsReceipts: () => {
    return axiosInstance.get<any>(`${GR_API_URL}`).then(res => res.data.data as GoodsReceipt[]);
  },

  getAllInventories: (params?: { 
    storeId?: string;
    keyword?: string;
    expiryFilter?: string;
    stockFilter?: string;
  }) => {
    return axiosInstance.get<any>(`${INV_API_URL}`, { params }).then(res => res.data.data as Inventory[]);
  },

  getInventoryTransactions: (params?: { 
    storeId?: string; 
    variantId?: string; 
    keyword?: string;
    transactionType?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    size?: number;
  }) => {
    return axiosInstance.get<any>(`${INV_API_URL}/transactions`, { params }).then(res => res.data.data);
  }
};
