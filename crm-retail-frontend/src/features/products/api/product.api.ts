import axiosClient from '@/common/api/axiosClient'
import type { ApiResponse, PageResponse } from '@/common/types/api'
import type { Product, CreateProductRequest, UpdateProductRequest, ProductFilter, Category } from '@/common/types/product'

export const productApi = {
  getAll: (params: ProductFilter) =>
    axiosClient.get<ApiResponse<PageResponse<Product>>>('/products', { params }),

  getById: (id: number) =>
    axiosClient.get<ApiResponse<Product>>(`/products/${id}`),

  create: (data: CreateProductRequest) =>
    axiosClient.post<ApiResponse<Product>>('/products', data),

  update: (id: number, data: UpdateProductRequest) =>
    axiosClient.put<ApiResponse<Product>>(`/products/${id}`, data),

  changeStatus: (id: number, status: string) =>
    axiosClient.patch(`/products/${id}/status`, { status }),

  getCategories: () =>
    axiosClient.get<ApiResponse<Category[]>>('/categories'),

  createCategory: (data: { name: string; description?: string }) =>
    axiosClient.post<ApiResponse<Category>>('/categories', data),
}
