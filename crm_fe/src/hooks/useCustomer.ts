import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../services/query/queryKeys';
import { customerApi } from '../services/customerApi';
import {
  Customer,
  CreateCustomerRequest,
  UpdateCustomerRequest,
  CustomerListResponse,
  CustomerSearchRequest
} from '../types/customer';

const unwrapSuccessData = <T,>(response: any): T => {
  if (!response) return null as any;
  // If the data is nested inside data.data
  if (response.data && response.data.data) {
    return response.data.data;
  }
  // If the data is directly in response.data
  if (response.data !== undefined) {
    return response.data;
  }
  // Fallback to response itself
  return response;
};

// Get all customers with search/filter
export const useCustomers = (params?: {
  keyword?: string;
  customerType?: string;
  status?: string;
  includeDeleted?: boolean;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: string;
}) => {
  return useQuery({
    queryKey: queryKeys.customersList(params),
    queryFn: async () => {
      const response = await customerApi.getAllCustomers(params);
      return unwrapSuccessData<CustomerListResponse>(response);
    },
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
  });
};

// Get customer by ID
export const useCustomer = (id: string) => {
  return useQuery({
    queryKey: queryKeys.customerDetail(id),
    queryFn: async () => {
      const response = await customerApi.getCustomerById(id);
      return unwrapSuccessData<Customer>(response);
    },
    enabled: !!id,
  });
};

// Create customer
export const useCreateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCustomerRequest) => {
      const response = await customerApi.createCustomer(data);
      return unwrapSuccessData<Customer>(response);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.customers() });
    },
  });
};

// Update customer
export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateCustomerRequest }) => {
      const response = await customerApi.updateCustomer(id, data);
      return unwrapSuccessData<Customer>(response);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.customerDetail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.customers() });
    },
  });
};

// Delete customer
export const useDeleteCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await customerApi.deleteCustomer(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.customers() });
    },
  });
};

// Restore customer
export const useRestoreCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await customerApi.restoreCustomer(id);
      return unwrapSuccessData<Customer>(response);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.customers() });
    },
  });
};

// Check customer code exists
export const useCheckCustomerCodeExists = (code: string) => {
  return useQuery({
    queryKey: ['customerCode', code],
    queryFn: async () => {
      const response = await customerApi.checkCustomerCodeExists(code);
      return unwrapSuccessData<boolean>(response);
    },
    enabled: !!code,
  });
};

// Check email exists
export const useCheckEmailExists = (email: string, excludeId?: string) => {
  return useQuery({
    queryKey: ['customerEmail', email, excludeId],
    queryFn: async () => {
      const response = await customerApi.checkEmailExists(email, excludeId);
      return unwrapSuccessData<boolean>(response);
    },
    enabled: !!email,
  });
};

// Search customers
export const useSearchCustomers = (request: CustomerSearchRequest) => {
  return useQuery({
    queryKey: queryKeys.customersList(request),
    queryFn: async () => {
      const response = await customerApi.searchCustomers(request);
      return unwrapSuccessData<CustomerListResponse>(response);
    },
  });
};
