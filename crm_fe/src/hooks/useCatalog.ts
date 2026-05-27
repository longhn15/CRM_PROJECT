import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../services/query/queryKeys';
import { categoryApi, unitApi, brandApi, productApi, productVariantApi } from '../services/catalogApi';
import { CreateCategoryRequest, UpdateCategoryRequest, CreateUnitRequest, UpdateUnitRequest, CreateBrandRequest, UpdateBrandRequest, CreateProductRequest, ProductAttributeValueRequest, BatchProductVariantRequest } from '../types/catalog';
import toast from 'react-hot-toast';

export const useCategorySearch = (params: { keyword?: string; status?: string; parentId?: string; page?: number; size?: number; includeDeleted?: boolean }) => {
  return useQuery({
    queryKey: queryKeys.categoriesList(params),
    queryFn: () => categoryApi.searchCategories(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCategoryStatistics = () => {
  return useQuery({
    queryKey: queryKeys.categoriesCounts(),
    queryFn: () => categoryApi.getStatistics(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useParentCategories = () => {
  return useQuery({
    queryKey: queryKeys.categoriesParents(),
    queryFn: () => categoryApi.getParentCategories(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useActiveCategories = () => {
  return useQuery({
    queryKey: queryKeys.categoriesActive(),
    queryFn: () => categoryApi.getActiveCategories(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCategoryRequest) => categoryApi.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories() });
      toast.success('Tạo danh mục thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) return;
      const message = error.response?.data?.message || 'Lỗi khi tạo danh mục';
      toast.error(message);
    },
  });
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { categoryId: string; data: UpdateCategoryRequest }) =>
      categoryApi.updateCategory(payload.categoryId, payload.data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories() });
      queryClient.invalidateQueries({ queryKey: queryKeys.categoryDetail(variables.categoryId) });
      toast.success('Cập nhật danh mục thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) return;
      const message = error.response?.data?.message || 'Lỗi khi cập nhật danh mục';
      toast.error(message);
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (categoryId: string) => categoryApi.deleteCategory(categoryId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories() });
      toast.success('Xóa danh mục thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi xóa danh mục';
      toast.error(message);
    },
  });
};

export const useRestoreCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (categoryId: string) => categoryApi.restoreCategory(categoryId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories() });
      toast.success('Khôi phục danh mục thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi khôi phục danh mục';
      toast.error(message);
    },
  });
};

export const useUnitSearch = (params: { keyword?: string; status?: string; page?: number; size?: number; includeDeleted?: boolean }) => {
  return useQuery({
    queryKey: queryKeys.unitsList(params),
    queryFn: () => unitApi.searchUnits(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateUnit = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateUnitRequest) => unitApi.createUnit(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.units() });
      toast.success('Tạo đơn vị tính thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) return;
      const message = error.response?.data?.message || 'Lỗi khi tạo đơn vị tính';
      toast.error(message);
    },
  });
};

export const useUpdateUnit = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { unitId: string; data: UpdateUnitRequest }) =>
      unitApi.updateUnit(payload.unitId, payload.data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.units() });
      queryClient.invalidateQueries({ queryKey: queryKeys.unitDetail(variables.unitId) });
      toast.success('Cập nhật đơn vị tính thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) return;
      const message = error.response?.data?.message || 'Lỗi khi cập nhật đơn vị tính';
      toast.error(message);
    },
  });
};

export const useDeleteUnit = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (unitId: string) => unitApi.deleteUnit(unitId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.units() });
      toast.success('Xóa đơn vị tính thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi xóa đơn vị tính';
      toast.error(message);
    },
  });
};

export const useRestoreUnit = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (unitId: string) => unitApi.restoreUnit(unitId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.units() });
      toast.success('Khôi phục đơn vị tính thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi khôi phục đơn vị tính';
      toast.error(message);
    },
  });
};

export const useAllUnits = () => {
  return useQuery({
    queryKey: [...queryKeys.units(), 'all'],
    queryFn: () => unitApi.getAllUnits(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useBrandSearch = (params: { keyword?: string; status?: string; page?: number; size?: number; includeDeleted?: boolean }) => {
  return useQuery({
    queryKey: queryKeys.brandsList(params),
    queryFn: () => brandApi.searchBrands(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateBrand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBrandRequest) => brandApi.createBrand(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.brands() });
      toast.success('Tạo thương hiệu thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) return;
      const message = error.response?.data?.message || 'Lỗi khi tạo thương hiệu';
      toast.error(message);
    },
  });
};

export const useUpdateBrand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { brandId: string; data: UpdateBrandRequest }) =>
      brandApi.updateBrand(payload.brandId, payload.data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.brands() });
      queryClient.invalidateQueries({ queryKey: queryKeys.brandDetail(variables.brandId) });
      toast.success('Cập nhật thương hiệu thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) return;
      const message = error.response?.data?.message || 'Lỗi khi cập nhật thương hiệu';
      toast.error(message);
    },
  });
};

export const useDeleteBrand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (brandId: string) => brandApi.deleteBrand(brandId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.brands() });
      toast.success('Xóa thương hiệu thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi xóa thương hiệu';
      toast.error(message);
    },
  });
};

export const useRestoreBrand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (brandId: string) => brandApi.restoreBrand(brandId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.brands() });
      toast.success('Khôi phục thương hiệu thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi khôi phục thương hiệu';
      toast.error(message);
    },
  });
};

export const useAllBrands = () => {
  return useQuery({
    queryKey: [...queryKeys.brands(), 'all'],
    queryFn: () => brandApi.getAllBrands(),
    staleTime: 1000 * 60 * 5,
  });
};
export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateProductRequest) => productApi.createProduct(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products() });
      toast.success('Tạo sản phẩm thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) return;
      const message = error.response?.data?.message || 'Lỗi khi tạo sản phẩm';
      toast.error(message);
    },
  });
};

export const useProductSearch = (params: {
  keyword?: string;
  status?: string;
  categoryId?: string;
  brandId?: string;
  page?: number;
  size?: number;
  includeDeleted?: boolean;
}) => {
  return useQuery({
    queryKey: queryKeys.productsList(params),
    queryFn: () => productApi.searchProducts(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
  });
};

export const useProductVariantSearch = (params: {
  keyword?: string;
  status?: string;
  page?: number;
  size?: number;
  includeDeleted?: boolean;
}, enabled = true) => {
  return useQuery({
    queryKey: ['variants', 'list', params],
    queryFn: () => productVariantApi.searchVariants(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
    enabled,
  });
};

export const useProductDetail = (productId: string, enabled = true) => {
  return useQuery({
    queryKey: queryKeys.productDetail(productId),
    queryFn: () => productApi.getProductById(productId),
    enabled: !!productId && enabled,
    staleTime: 1000 * 60 * 5,
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { productId: string; data: any }) =>
      productApi.updateProduct(payload.productId, payload.data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products() });
      queryClient.invalidateQueries({ queryKey: queryKeys.productDetail(variables.productId) });
      toast.success('Cập nhật sản phẩm thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) return;
      const message = error.response?.data?.message || 'Lỗi khi cập nhật sản phẩm';
      toast.error(message);
    },
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (productId: string) => productApi.deleteProduct(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products() });
      toast.success('Xóa sản phẩm thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi xóa sản phẩm';
      toast.error(message);
    },
  });
};

export const useRestoreProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (productId: string) => productApi.restoreProduct(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products() });
      toast.success('Khôi phục sản phẩm thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi khôi phục sản phẩm';
      toast.error(message);
    },
  });
};

export const useAttributeTypes = () => {
  return useQuery({
    queryKey: ['attribute-types', 'list'],
    queryFn: () => productApi.getAttributeTypes(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useAttributeTypeSearch = (params: { keyword?: string; page?: number; size?: number; includeDeleted?: boolean }) => {
  return useQuery({
    queryKey: ['attribute-types', 'search', params],
    queryFn: () => productApi.searchAttributeTypes(params),
    placeholderData: (prev) => prev,
  });
};

export const useCreateAttributeType = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; code: string }) => productApi.createAttributeType(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attribute-types'] });
      toast.success('Tạo loại thuộc tính thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi tạo loại thuộc tính';
      toast.error(message);
    },
  });
};

export const useUpdateAttributeType = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { id: string; data: { name: string; code: string } }) =>
      productApi.updateAttributeType(payload.id, payload.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attribute-types'] });
      toast.success('Cập nhật loại thuộc tính thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi cập nhật loại thuộc tính';
      toast.error(message);
    },
  });
};

export const useDeleteAttributeType = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productApi.deleteAttributeType(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attribute-types'] });
      toast.success('Xóa loại thuộc tính thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi xóa loại thuộc tính';
      toast.error(message);
    },
  });
};

export const useRestoreAttributeType = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productApi.restoreAttributeType(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attribute-types'] });
      toast.success('Khôi phục loại thuộc tính thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi khôi phục loại thuộc tính';
      toast.error(message);
    },
  });
};

export const useCreateAttributeValues = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { productId: string; data: ProductAttributeValueRequest[] }) =>
      productApi.createAttributeValues(payload.productId, payload.data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.productDetail(variables.productId) });
      toast.success('Lưu thuộc tính thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi lưu thuộc tính';
      toast.error(message);
    },
  });
};

export const useCreateBatchVariants = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { productId: string; data: BatchProductVariantRequest[] }) =>
      productApi.createBatchVariants(payload.productId, payload.data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.productDetail(variables.productId) });
      toast.success('Tạo biến thể hàng loạt thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi tạo biến thể hàng loạt';
      toast.error(message);
    },
  });
};

export const useCreateProductVariant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { productId: string; data: any }) =>
      productVariantApi.createVariant(payload.productId, payload.data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.productDetail(variables.productId) });
      toast.success('Tạo biến thể thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi tạo biến thể';
      toast.error(message);
    },
  });
};

export const useUpdateProductVariant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { variantId: string; productId?: string; data: any }) =>
      productVariantApi.updateVariant(payload.variantId, payload.data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products() });
      if (variables.productId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.productDetail(variables.productId) });
      }
      toast.success('Cập nhật biến thể thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi cập nhật biến thể';
      toast.error(message);
    },
  });
};

export const useDeleteProductVariant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: string | { variantId: string; productId?: string }) => {
      const id = typeof payload === 'string' ? payload : payload.variantId;
      return productVariantApi.deleteVariant(id);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products() });
      const productId = typeof variables === 'string' ? null : variables.productId;
      if (productId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.productDetail(productId) });
      }
      toast.success('Xóa biến thể thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi xóa biến thể';
      toast.error(message);
    },
  });
};

export const useRestoreProductVariant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: string | { variantId: string; productId?: string }) => {
      const id = typeof payload === 'string' ? payload : payload.variantId;
      return productVariantApi.restoreVariant(id);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products() });
      const productId = typeof variables === 'string' ? null : variables.productId;
      if (productId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.productDetail(productId) });
      }
      toast.success('Khôi phục biến thể thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi khôi phục biến thể';
      toast.error(message);
    },
  });
};

