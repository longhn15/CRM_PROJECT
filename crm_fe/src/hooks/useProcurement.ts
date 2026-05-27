import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../services/query/queryKeys';
import { procurementApi } from '../services/procurementApi';
import {
  Supplier,
  CreateSupplierRequest,
  UpdateSupplierRequest,
  SupplierListResponse,
  PurchaseOrder,
  CreatePurchaseOrderRequest,
  UpdatePurchaseOrderRequest,
  ReceivePurchaseOrderRequest,
  PurchaseOrderListResponse
} from '../types/procurement';

const unwrapSuccessData = <T,>(response: any): T => {
  if (!response) return null as any;
  if (response.data && response.data.data) {
    return response.data.data;
  }
  if (response.data !== undefined) {
    return response.data;
  }
  return response;
};

// Get all suppliers with search/filter
export const useSuppliers = (params?: {
  keyword?: string;
  status?: string;
  province?: string;
  district?: string;
  ward?: string;
  includeDeleted?: boolean;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: string;
}) => {
  return useQuery({
    queryKey: queryKeys.suppliersList(params),
    queryFn: async () => {
      const response = await procurementApi.searchSuppliers(params);
      return unwrapSuccessData<SupplierListResponse>(response);
    },
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
  });
};

// Get supplier by ID
export const useSupplier = (id: string) => {
  return useQuery({
    queryKey: queryKeys.supplierDetail(id),
    queryFn: async () => {
      const response = await procurementApi.getSupplierById(id);
      return unwrapSuccessData<Supplier>(response);
    },
    enabled: !!id,
  });
};

// Create supplier
export const useCreateSupplier = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateSupplierRequest) => {
      const response = await procurementApi.createSupplier(data);
      return unwrapSuccessData<Supplier>(response);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers() });
    },
  });
};

// Update supplier
export const useUpdateSupplier = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateSupplierRequest }) => {
      const response = await procurementApi.updateSupplier(id, data);
      return unwrapSuccessData<Supplier>(response);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.supplierDetail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers() });
    },
  });
};

// Delete supplier
export const useDeleteSupplier = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await procurementApi.deleteSupplier(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers() });
    },
  });
};

// Restore supplier
export const useRestoreSupplier = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await procurementApi.restoreSupplier(id);
      return unwrapSuccessData<Supplier>(response);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers() });
    },
  });
};

// ==========================================
// PURCHASE ORDERS HOOKS
// ==========================================

// Get all purchase orders with search/filter
export const usePurchaseOrders = (params?: {
  keyword?: string;
  storeId?: string;
  supplierId?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  size?: number;
}) => {
  return useQuery({
    queryKey: queryKeys.purchaseOrdersList(params),
    queryFn: async () => {
      const response = await procurementApi.searchPurchaseOrders(params);
      return unwrapSuccessData<PurchaseOrderListResponse>(response);
    },
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
  });
};

// Get purchase order by ID
export const usePurchaseOrder = (id: string) => {
  return useQuery({
    queryKey: queryKeys.purchaseOrderDetail(id),
    queryFn: async () => {
      const response = await procurementApi.getPurchaseOrderById(id);
      return unwrapSuccessData<PurchaseOrder>(response);
    },
    enabled: !!id,
  });
};

// Create purchase order
export const useCreatePurchaseOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreatePurchaseOrderRequest) => {
      const response = await procurementApi.createPurchaseOrder(data);
      return unwrapSuccessData<PurchaseOrder>(response);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.purchaseOrders() });
    },
  });
};

// Update purchase order
export const useUpdatePurchaseOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdatePurchaseOrderRequest }) => {
      const response = await procurementApi.updatePurchaseOrder(id, data);
      return unwrapSuccessData<PurchaseOrder>(response);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.purchaseOrderDetail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.purchaseOrders() });
    },
  });
};

// Receive purchase order (nhập kho)
export const useReceivePurchaseOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ReceivePurchaseOrderRequest }) => {
      const response = await procurementApi.receivePurchaseOrder(id, data);
      return unwrapSuccessData<PurchaseOrder>(response);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.purchaseOrderDetail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.purchaseOrders() });
      // Invalidate stores since inventory on_hand_qty will change
      queryClient.invalidateQueries({ queryKey: queryKeys.stores() });
    },
  });
};

// Cancel purchase order
export const useCancelPurchaseOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await procurementApi.cancelPurchaseOrder(id);
      return unwrapSuccessData<PurchaseOrder>(response);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.purchaseOrderDetail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.purchaseOrders() });
    },
  });
};

// Place purchase order (xác nhận đặt hàng)
export const usePlacePurchaseOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await procurementApi.placePurchaseOrder(id);
      return unwrapSuccessData<PurchaseOrder>(response);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.purchaseOrderDetail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.purchaseOrders() });
    },
  });
};
