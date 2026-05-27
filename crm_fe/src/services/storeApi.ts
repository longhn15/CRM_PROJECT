import { CreateStoreRequest, Store, StoreListResponse, UpdateStoreRequest, CreateAssignmentRequest, StoreAssignment, UpdateAssignmentRequest, StoreVariant, AssignVariantsRequest, UpdateStoreVariantRequest, StoreVariantPrice, StoreVariantPriceRequest } from '../types/store';
import axiosInstance from './axiosInstance';

const API_URL = '/stores';

export const storeApi = {
  getStoreById: (id: string) => {
    return axiosInstance.get<any>(`${API_URL}/${id}`).then(res => res.data.data as Store);
  },

  createStore: (data: CreateStoreRequest) => {
    return axiosInstance.post<any>(`${API_URL}`, data).then(res => res.data.data as Store);
  },

  updateStore: (id: string, data: UpdateStoreRequest) => {
    return axiosInstance.put<any>(`${API_URL}/${id}`, data).then(res => res.data.data as Store);
  },

  deleteStore: (id: string) => {
    return axiosInstance.delete<any>(`${API_URL}/${id}`).then(res => res.data.data);
  },

  restoreStore: (id: string) => {
    return axiosInstance.post<any>(`${API_URL}/${id}/restore`).then(res => res.data.data as Store);
  },

  searchStores: (params: {
    keyword?: string;
    type?: string;
    status?: string;
    province?: string;
    district?: string;
    ward?: string;
    includeDeleted?: boolean;
    page?: number;
    size?: number;
  }) => {
    return axiosInstance.get<any>(`${API_URL}/search`, { params }).then(res => res.data.data as StoreListResponse);
  },

  getAllStores: () => {
    return axiosInstance.get<any>(`${API_URL}`).then(res => res.data.data as Store[]);
  },

  createAssignment: (data: CreateAssignmentRequest) => {
    return axiosInstance.post<any>(`${API_URL}/assignments`, data).then(res => res.data.data as StoreAssignment);
  },

  updateAssignment: (id: string, data: UpdateAssignmentRequest) => {
    return axiosInstance.put<any>(`${API_URL}/assignments/${id}`, data).then(res => res.data.data as StoreAssignment);
  },

  deleteAssignment: (id: string) => {
    return axiosInstance.delete<any>(`${API_URL}/assignments/${id}`).then(res => res.data.data);
  },

  getAssignmentsByStore: (storeId: string) => {
    return axiosInstance.get<any>(`${API_URL}/${storeId}/assignments`).then(res => res.data.data as StoreAssignment[]);
  },

  getAssignmentsByStaff: (staffId: string) => {
    return axiosInstance.get<any>(`${API_URL}/assignments/staffs/${staffId}`).then(res => res.data.data as StoreAssignment[]);
  },

  searchAssignments: (params: {
    keyword?: string;
    storeId?: string;
    staffId?: string;
    status?: string;
    page?: number;
    size?: number;
  }) => {
    return axiosInstance.get<any>(`${API_URL}/assignments`, { params }).then(res => res.data.data as {
      content: StoreAssignment[];
      totalElements: number;
      totalPages: number;
      number: number;
      size: number;
    });
  },

  assignVariantsToStore: (storeId: string, data: AssignVariantsRequest) => {
    return axiosInstance.post<any>(`${API_URL}/${storeId}/variants/assign`, data).then(res => res.data.data as StoreVariant[]);
  },

  searchStoreVariants: (params: {
    storeId?: string;
    productId?: string;
    status?: string;
    isSellable?: boolean;
    isDisplayed?: boolean;
    keyword?: string;
    page?: number;
    size?: number;
  }) => {
    return axiosInstance.get<any>(`${API_URL}/variants`, { params }).then(res => res.data.data as {
      content: StoreVariant[];
      totalElements: number;
      totalPages: number;
      number: number;
      size: number;
    });
  },

  updateStoreVariant: (id: string, data: UpdateStoreVariantRequest) => {
    return axiosInstance.put<any>(`${API_URL}/variants/${id}`, data).then(res => res.data.data as StoreVariant);
  },

  deleteStoreVariant: (id: string) => {
    return axiosInstance.delete<any>(`${API_URL}/variants/${id}`).then(res => res.data.data);
  },

  getVariantPrices: (
    storeId: string,
    variantId: string,
    params?: {
      sellingPrice?: number;
      status?: string;
      fromDate?: string;
      toDate?: string;
      page?: number;
      size?: number;
    }
  ) => {
    return axiosInstance
      .get<any>(`${API_URL}/${storeId}/variants/${variantId}/prices`, { params })
      .then(res => res.data.data as {
        content: StoreVariantPrice[];
        totalElements: number;
        totalPages: number;
        number: number;
        size: number;
      });
  },

  getDeletedVariantPrices: (
    storeId: string,
    variantId: string,
    params?: {
      sellingPrice?: number;
      status?: string;
      fromDate?: string;
      toDate?: string;
      page?: number;
      size?: number;
    }
  ) => {
    return axiosInstance
      .get<any>(`${API_URL}/${storeId}/variants/${variantId}/prices/deleted`, { params })
      .then(res => res.data.data as {
        content: StoreVariantPrice[];
        totalElements: number;
        totalPages: number;
        number: number;
        size: number;
      });
  },

  createVariantPrice: (storeId: string, variantId: string, data: StoreVariantPriceRequest) => {
    return axiosInstance
      .post<any>(`${API_URL}/${storeId}/variants/${variantId}/prices`, data)
      .then(res => res.data.data as StoreVariantPrice);
  },

  updateVariantPrice: (priceId: string, data: StoreVariantPriceRequest) => {
    return axiosInstance
      .put<any>(`${API_URL}/variants/prices/${priceId}`, data)
      .then(res => res.data.data as StoreVariantPrice);
  },

  deleteVariantPrice: (priceId: string) => {
    return axiosInstance
      .delete<any>(`${API_URL}/variants/prices/${priceId}`)
      .then(res => res.data.data);
  },

  restoreVariantPrice: (priceId: string) => {
    return axiosInstance
      .post<any>(`${API_URL}/variants/prices/${priceId}/restore`)
      .then(res => res.data.data as StoreVariantPrice);
  },
};
