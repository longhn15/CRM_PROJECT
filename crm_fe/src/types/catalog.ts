export interface Category {
  id: string;
  code: string;
  name: string;
  description?: string;
  status: string; // 'ACTIVE' | 'INACTIVE' | 'DELETED'
  parentId?: string;
  parentName?: string;
  createdAt: string;
  createdBy?: string;
  updatedAt?: string;
  updatedBy?: string;
  deletedAt?: string;
  deletedBy?: string;
}

export interface CreateCategoryRequest {
  code: string;
  name: string;
  description?: string;
  status?: string;
  parentId?: string;
}

export interface UpdateCategoryRequest {
  name: string;
  description?: string;
  status: string;
  parentId?: string;
}

export interface CategoryListResponse {
  content: Category[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface CountsResponse {
  total: number;
  active: number;
  deleted: number;
}

export interface Unit {
  id: string;
  code: string;
  name: string;
  status: string; // 'ACTIVE' | 'INACTIVE' | 'DELETED'
  createdAt: string;
  createdBy?: string;
  updatedAt?: string;
  updatedBy?: string;
  deletedAt?: string;
  deletedBy?: string;
}

export interface CreateUnitRequest {
  code: string;
  name: string;
  status?: string;
}

export interface UpdateUnitRequest {
  name: string;
  status: string;
}

export interface UnitListResponse {
  content: Unit[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface Brand {
  id: string;
  code: string;
  name: string;
  status: string; // 'ACTIVE' | 'INACTIVE' | 'DELETED'
  createdAt: string;
  createdBy?: string;
  updatedAt?: string;
  updatedBy?: string;
  deletedAt?: string;
  deletedBy?: string;
}

export interface CreateBrandRequest {
  code: string;
  name: string;
  status?: string;
}

export interface UpdateBrandRequest {
  name: string;
  status: string;
}

export interface BrandListResponse {
  content: Brand[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}
export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED' | 'DELETED';

export interface Product {
  id: string;
  code: string;
  barcode?: string;
  name: string;
  description?: string;
  status: ProductStatus;
  categoryId?: string;
  category?: { id: string; name: string };
  brandId?: string;
  brand?: { id: string; name: string };
  unitId?: string;
  unit?: { id: string; name: string };
  sellingPrice?: string; // decimal as string
  costPrice?: string; // decimal as string
  stockQuantity?: number;
  media?: Array<{ id: string; url: string; resourceType: string }>;
  createdAt: string;
  createdBy?: string;
  updatedAt?: string;
  updatedBy?: string;
  deletedAt?: string;
  deletedBy?: string;
}

export interface CreateProductRequest {
  code: string;
  name: string;
  description?: string;
  status?: ProductStatus;
  categoryId?: string;
  brandId?: string;
  unitId?: string;
  barcode?: string;
  sellingPrice?: string;
  costPrice?: string;
  stockQuantity?: number;
  mediaIds?: string[];
}

export interface ProductListResponse {
  content: Product[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

