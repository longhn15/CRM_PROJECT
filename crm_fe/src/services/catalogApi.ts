import { CreateCategoryRequest, UpdateCategoryRequest, CountsResponse, CreateUnitRequest, UpdateUnitRequest, CreateBrandRequest, UpdateBrandRequest } from '../types/catalog';
import axiosInstance from './axiosInstance';

const CATEGORY_API_URL = '/catalog/categories';
const UNIT_API_URL = '/catalog/units';
const BRAND_API_URL = '/catalog/brands';

export const categoryApi = {
  searchCategories: (params: { keyword?: string; status?: string; parentId?: string; page?: number; size?: number; includeDeleted?: boolean }) => {
    return axiosInstance.get<any>(`${CATEGORY_API_URL}/search`, { params }).then(res => res.data.data);
  },

  getParentCategories: () => {
    return axiosInstance.get<any>(`${CATEGORY_API_URL}/parents`).then(res => res.data.data);
  },

  getStatistics: () => {
    return axiosInstance.get<any>(`${CATEGORY_API_URL}/counts`).then(res => res.data.data as CountsResponse);
  },

  getCategoryById: (categoryId: string) => {
    return axiosInstance.get<any>(`${CATEGORY_API_URL}/${categoryId}`).then(res => res.data.data);
  },

  createCategory: (data: CreateCategoryRequest) => {
    return axiosInstance.post<any>(`${CATEGORY_API_URL}`, data).then(res => res.data.data);
  },

  updateCategory: (categoryId: string, data: UpdateCategoryRequest) => {
    return axiosInstance.put<any>(`${CATEGORY_API_URL}/${categoryId}`, data).then(res => res.data.data);
  },

  deleteCategory: (categoryId: string) => {
    return axiosInstance.delete<any>(`${CATEGORY_API_URL}/${categoryId}`).then(res => res.data.data);
  },

  restoreCategory: (categoryId: string) => {
    return axiosInstance.post<any>(`${CATEGORY_API_URL}/${categoryId}/restore`).then(res => res.data.data);
  },
};

export const unitApi = {
  searchUnits: (params: { keyword?: string; status?: string; page?: number; size?: number; includeDeleted?: boolean }) => {
    return axiosInstance.get<any>(`${UNIT_API_URL}/search`, { params }).then(res => res.data.data);
  },

  getUnitById: (unitId: string) => {
    return axiosInstance.get<any>(`${UNIT_API_URL}/${unitId}`).then(res => res.data.data);
  },

  createUnit: (data: CreateUnitRequest) => {
    return axiosInstance.post<any>(`${UNIT_API_URL}`, data).then(res => res.data.data);
  },

  updateUnit: (unitId: string, data: UpdateUnitRequest) => {
    return axiosInstance.put<any>(`${UNIT_API_URL}/${unitId}`, data).then(res => res.data.data);
  },

  deleteUnit: (unitId: string) => {
    return axiosInstance.delete<any>(`${UNIT_API_URL}/${unitId}`).then(res => res.data.data);
  },

  restoreUnit: (unitId: string) => {
    return axiosInstance.post<any>(`${UNIT_API_URL}/${unitId}/restore`).then(res => res.data.data);
  },
};

export const brandApi = {
  searchBrands: (params: { keyword?: string; status?: string; page?: number; size?: number; includeDeleted?: boolean }) => {
    return axiosInstance.get<any>(`${BRAND_API_URL}/search`, { params }).then(res => res.data.data);
  },

  getBrandById: (brandId: string) => {
    return axiosInstance.get<any>(`${BRAND_API_URL}/${brandId}`).then(res => res.data.data);
  },

  createBrand: (data: CreateBrandRequest) => {
    return axiosInstance.post<any>(`${BRAND_API_URL}`, data).then(res => res.data.data);
  },

  updateBrand: (brandId: string, data: UpdateBrandRequest) => {
    return axiosInstance.put<any>(`${BRAND_API_URL}/${brandId}`, data).then(res => res.data.data);
  },

  deleteBrand: (brandId: string) => {
    return axiosInstance.delete<any>(`${BRAND_API_URL}/${brandId}`).then(res => res.data.data);
  },

  restoreBrand: (brandId: string) => {
    return axiosInstance.post<any>(`${BRAND_API_URL}/${brandId}/restore`).then(res => res.data.data);
  },
};



