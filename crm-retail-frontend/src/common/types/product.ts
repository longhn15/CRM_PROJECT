export interface Product {
  id: number
  productCode: string
  sku: string
  name: string
  unit: string
  categoryId: number
  categoryName: string
  sellingPrice: number
  costPrice: number
  stockQuantity: number
  imageUrl?: string
  description?: string
  status: string
  createdAt: string
  updatedAt: string
}

export interface Category {
  id: number
  categoryCode: string
  name: string
  description?: string
  status: string
}

export interface CreateProductRequest {
  sku: string
  name: string
  unit: string
  categoryId: number
  sellingPrice: number
  costPrice: number
  stockQuantity?: number
  imageUrl?: string
  description?: string
}

export type UpdateProductRequest = Partial<Omit<CreateProductRequest, 'sku'>>

export interface ProductFilter {
  search?: string
  categoryId?: number
  status?: string
  page?: number
  size?: number
}
