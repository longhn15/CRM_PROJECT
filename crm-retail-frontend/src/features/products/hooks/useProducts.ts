import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { productApi } from '../api/product.api'
import type { ProductFilter, CreateProductRequest, UpdateProductRequest } from '@/common/types/product'
import { message } from 'antd'

const PRODUCT_KEYS = {
  all: ['products'] as const,
  lists: () => [...PRODUCT_KEYS.all, 'list'] as const,
  list: (f: ProductFilter) => [...PRODUCT_KEYS.lists(), f] as const,
  detail: (id: number) => [...PRODUCT_KEYS.all, 'detail', id] as const,
  categories: ['categories'] as const,
}

export const useProducts = (filters: ProductFilter) =>
  useQuery({
    queryKey: PRODUCT_KEYS.list(filters),
    queryFn: () => productApi.getAll(filters).then(r => r.data.data),
  })

export const useProduct = (id: number) =>
  useQuery({
    queryKey: PRODUCT_KEYS.detail(id),
    queryFn: () => productApi.getById(id).then(r => r.data.data),
    enabled: !!id,
  })

export const useCategories = () =>
  useQuery({
    queryKey: PRODUCT_KEYS.categories,
    queryFn: () => productApi.getCategories().then(r => r.data.data),
    staleTime: Infinity, // categories rarely change
  })

export const useCreateProduct = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateProductRequest) => productApi.create(data).then(r => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCT_KEYS.lists() })
      message.success('Tạo sản phẩm thành công')
    },
  })
}

export const useUpdateProduct = (id: number) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: UpdateProductRequest) => productApi.update(id, data).then(r => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCT_KEYS.lists() })
      qc.invalidateQueries({ queryKey: PRODUCT_KEYS.detail(id) })
      message.success('Cập nhật sản phẩm thành công')
    },
  })
}
