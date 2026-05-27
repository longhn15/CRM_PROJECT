import { CreateCategoryRequest, UpdateCategoryRequest, CountsResponse, CreateUnitRequest, UpdateUnitRequest, CreateBrandRequest, UpdateBrandRequest, CreateProductRequest, ProductAttributeValueRequest, BatchProductVariantRequest } from '../types/catalog';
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

  getActiveCategories: () => {
    return axiosInstance.get<any>(`${CATEGORY_API_URL}/active`).then(res => res.data.data);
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

  getAllUnits: () => {
    return axiosInstance.get<any>(`${UNIT_API_URL}`).then(res => res.data.data);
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

  getAllBrands: () => {
    return axiosInstance.get<any>(`${BRAND_API_URL}`).then(res => res.data.data);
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

export const productApi = {
  createProduct: (data: CreateProductRequest) =>
    axiosInstance.post<any>('/catalog/products', data).then(res => res.data.data),

  searchProducts: (params: {
    keyword?: string;
    status?: string;
    categoryId?: string;
    brandId?: string;
    page?: number;
    size?: number;
    includeDeleted?: boolean;
  }) =>
    axiosInstance
      .get<any>('/catalog/products/search', { params })
      .then(res => res.data.data),

  getProductById: (id: string) =>
    axiosInstance.get<any>(`/catalog/products/${id}`).then(res => res.data.data),

  updateProduct: (id: string, data: any) =>
    axiosInstance.put<any>(`/catalog/products/${id}`, data).then(res => res.data.data),

  deleteProduct: (id: string) =>
    axiosInstance.delete<any>(`/catalog/products/${id}`).then(res => res.data.data),

  restoreProduct: (id: string) =>
    axiosInstance.post<any>(`/catalog/products/${id}/restore`).then(res => res.data.data),

  createAttributeValues: (productId: string, data: ProductAttributeValueRequest[]) =>
    axiosInstance.post<any>(`/catalog/products/${productId}/attribute-values`, data).then(res => res.data.data),

  createBatchVariants: (productId: string, data: BatchProductVariantRequest[]) =>
    axiosInstance.post<any>(`/catalog/products/${productId}/variants`, data).then(res => res.data.data),

  getAttributeTypes: () =>
    axiosInstance.get<any>('/catalog/attribute-types').then(res => res.data.data),

  searchAttributeTypes: (params: { keyword?: string; page?: number; size?: number; includeDeleted?: boolean }) =>
    axiosInstance.get<any>('/catalog/attribute-types/search', { params }).then(res => res.data.data),

  createAttributeType: (data: { name: string; code: string }) =>
    axiosInstance.post<any>('/catalog/attribute-types', data).then(res => res.data.data),

  updateAttributeType: (id: string, data: { name: string; code: string }) =>
    axiosInstance.put<any>(`/catalog/attribute-types/${id}`, data).then(res => res.data.data),

  deleteAttributeType: (id: string) =>
    axiosInstance.delete<any>(`/catalog/attribute-types/${id}`).then(res => res.data.data),

  restoreAttributeType: (id: string) =>
    axiosInstance.post<any>(`/catalog/attribute-types/${id}/restore`).then(res => res.data.data),
};

export const productVariantApi = {
  createVariant: (productId: string, data: { sku: string; name?: string; barcode?: string; status?: string; mediaIds?: string[] }) =>
    axiosInstance.post<any>(`/catalog/variants?productId=${productId}`, data).then(res => res.data.data),
    
  updateVariant: (variantId: string, data: { sku?: string; name?: string; barcode?: string; status?: string; mediaIds?: string[]; attributeValueIds?: string[] }) =>
    axiosInstance.put<any>(`/catalog/variants/${variantId}`, data).then(res => res.data.data),
    
  deleteVariant: (variantId: string) =>
    axiosInstance.delete<any>(`/catalog/variants/${variantId}`).then(res => res.data.data),
    
  restoreVariant: (variantId: string) =>
    axiosInstance.post<any>(`/catalog/variants/${variantId}/restore`).then(res => res.data.data),

  searchVariants: (params: {
    keyword?: string;
    status?: string;
    page?: number;
    size?: number;
    includeDeleted?: boolean;
  }) =>
    axiosInstance
      .get<any>('/catalog/variants/search', { params })
      .then(res => res.data.data),
};
