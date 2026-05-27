import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../services/query/queryKeys';
import { storeApi } from '../services/storeApi';
import { CreateStoreRequest, Store, StoreListResponse, UpdateStoreRequest, CreateAssignmentRequest, UpdateAssignmentRequest, AssignVariantsRequest, UpdateStoreVariantRequest, StoreVariantPrice, StoreVariantPriceRequest } from '../types/store';
import toast from 'react-hot-toast';

// Read queries
export const useStoreSearch = (params: {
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
  return useQuery({
    queryKey: queryKeys.storesList(params),
    queryFn: () => storeApi.searchStores(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useStoreDetail = (storeId: string | null) => {
  return useQuery({
    queryKey: storeId ? queryKeys.storeDetail(storeId) : queryKeys.storeDetail(''),
    queryFn: () => {
      if (!storeId) throw new Error('Store ID is required');
      return storeApi.getStoreById(storeId);
    },
    enabled: !!storeId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useAllStores = () => {
  return useQuery({
    queryKey: [...queryKeys.stores(), 'all'],
    queryFn: () => storeApi.getAllStores(),
    staleTime: 1000 * 60 * 5,
  });
};

// Mutations
export const useCreateStore = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateStoreRequest) => storeApi.createStore(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stores() });
      toast.success('Tạo cửa hàng thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) {
        return;
      }
      const message = error.response?.data?.message || 'Lỗi khi tạo cửa hàng';
      toast.error(message);
    },
  });
};

export const useUpdateStore = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { storeId: string; data: UpdateStoreRequest }) =>
      storeApi.updateStore(payload.storeId, payload.data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stores() });
      queryClient.invalidateQueries({ queryKey: queryKeys.storeDetail(variables.storeId) });
      toast.success('Cập nhật cửa hàng thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) {
        return;
      }
      const message = error.response?.data?.message || 'Lỗi khi cập nhật cửa hàng';
      toast.error(message);
    },
  });
};

export const useDeleteStore = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (storeId: string) => storeApi.deleteStore(storeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stores() });
      toast.success('Xóa cửa hàng thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi xóa cửa hàng';
      toast.error(message);
    },
  });
};

export const useRestoreStore = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (storeId: string) => storeApi.restoreStore(storeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stores() });
      toast.success('Khôi phục cửa hàng thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi khôi phục cửa hàng';
      toast.error(message);
    },
  });
};

export const useStoreAssignments = (storeId: string) => {
  return useQuery({
    queryKey: queryKeys.storeAssignmentsByStore(storeId),
    queryFn: () => {
      if (!storeId) throw new Error('Store ID is required');
      return storeApi.getAssignmentsByStore(storeId);
    },
    enabled: !!storeId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useCreateAssignment = (storeId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateAssignmentRequest) => storeApi.createAssignment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.storeAssignments() });
      toast.success('Phân công nhân sự thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) {
        return; // Handled by form validation
      }
      const message = error.response?.data?.message || 'Lỗi khi phân công nhân sự';
      toast.error(message);
    },
  });
};

export const useUpdateAssignment = (storeId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { id: string; data: UpdateAssignmentRequest }) =>
      storeApi.updateAssignment(payload.id, payload.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.storeAssignments() });
      toast.success('Cập nhật phân công thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) {
        return; // Handled by form validation
      }
      const message = error.response?.data?.message || 'Lỗi khi cập nhật phân công';
      toast.error(message);
    },
  });
};

export const useDeleteAssignment = (storeId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => storeApi.deleteAssignment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.storeAssignments() });
      toast.success('Hủy phân công nhân sự thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi hủy phân công nhân sự';
      toast.error(message);
    },
  });
};

export const useAssignmentSearch = (params: {
  keyword?: string;
  storeId?: string;
  staffId?: string;
  status?: string;
  page?: number;
  size?: number;
}) => {
  return useQuery({
    queryKey: queryKeys.storeAssignmentsList(params),
    queryFn: () => storeApi.searchAssignments(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useStoreVariantSearch = (params: {
  storeId?: string;
  productId?: string;
  status?: string;
  isSellable?: boolean;
  isDisplayed?: boolean;
  keyword?: string;
  page?: number;
  size?: number;
}, enabled = true) => {
  return useQuery({
    queryKey: queryKeys.storeVariantsList(params),
    queryFn: () => storeApi.searchStoreVariants(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5, enabled,
  });
};

export const useAssignVariants = (storeId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AssignVariantsRequest) => storeApi.assignVariantsToStore(storeId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.storeVariants() });
      toast.success('Gán biến thể sản phẩm thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi gán biến thể';
      toast.error(message);
    },
  });
};

export const useUpdateStoreVariant = (storeId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { id: string; data: UpdateStoreVariantRequest }) =>
      storeApi.updateStoreVariant(payload.id, payload.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.storeVariants() });
      toast.success('Cập nhật gán biến thể thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi cập nhật gán biến thể';
      toast.error(message);
    },
  });
};

export const useDeleteStoreVariant = (storeId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => storeApi.deleteStoreVariant(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.storeVariants() });
      toast.success('Gỡ bỏ gán biến thể thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi gỡ bỏ gán biến thể';
      toast.error(message);
    },
  });
};

export const useVariantPrices = (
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
  return useQuery({
    queryKey: [...queryKeys.storeVariantPrices(storeId, variantId), 'active', params],
    queryFn: () => storeApi.getVariantPrices(storeId, variantId, params),
    enabled: !!storeId && !!variantId,
    placeholderData: keepPreviousData,
  });
};

export const useDeletedVariantPrices = (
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
  return useQuery({
    queryKey: [...queryKeys.storeVariantPrices(storeId, variantId), 'deleted', params],
    queryFn: () => storeApi.getDeletedVariantPrices(storeId, variantId, params),
    enabled: !!storeId && !!variantId,
    placeholderData: keepPreviousData,
  });
};

export const useCreateVariantPrice = (storeId: string, variantId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: StoreVariantPriceRequest) => storeApi.createVariantPrice(storeId, variantId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.storeVariantPrices(storeId, variantId) });
      toast.success('Thiết lập giá bán thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi thiết lập giá bán';
      toast.error(message);
    },
  });
};

export const useUpdateVariantPrice = (storeId: string, variantId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { priceId: string; data: StoreVariantPriceRequest }) =>
      storeApi.updateVariantPrice(payload.priceId, payload.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.storeVariantPrices(storeId, variantId) });
      toast.success('Cập nhật giá bán thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi cập nhật giá bán';
      toast.error(message);
    },
  });
};

export const useDeleteVariantPrice = (storeId: string, variantId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (priceId: string) => storeApi.deleteVariantPrice(priceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.storeVariantPrices(storeId, variantId) });
      toast.success('Xóa lịch giá thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi xóa lịch giá';
      toast.error(message);
    },
  });
};

export const useRestoreVariantPrice = (storeId: string, variantId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (priceId: string) => storeApi.restoreVariantPrice(priceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.storeVariantPrices(storeId, variantId) });
      toast.success('Khôi phục lịch giá thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi khôi phục lịch giá';
      toast.error(message);
    },
  });
};
