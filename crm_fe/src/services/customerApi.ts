import axiosInstance from './axiosInstance';
import { ApiResponse } from '../types/api';
import {
  Customer,
  CreateCustomerRequest,
  UpdateCustomerRequest,
  CustomerListResponse,
  CustomerStatistics,
  CustomerSearchRequest
} from '../types/customer';

export const customerApi = {
  // Get all customers with pagination and search
  getAllCustomers: async (
    params?: {
      keyword?: string;
      customerType?: string;
      status?: string;
      includeDeleted?: boolean;
      page?: number;
      size?: number;
      sortBy?: string;
      sortDirection?: string;
    }
  ): Promise<ApiResponse<CustomerListResponse>> => {
    const response = await axiosInstance.get('/customers', { params });
    return response.data;
  },

  // Get customer by ID
  getCustomerById: async (id: string): Promise<ApiResponse<Customer>> => {
    const response = await axiosInstance.get(`/customers/${id}`);
    return response.data;
  },

  // Create new customer
  createCustomer: async (data: CreateCustomerRequest): Promise<ApiResponse<Customer>> => {
    const response = await axiosInstance.post('/customers', data);
    return response.data;
  },

  // Update customer
  updateCustomer: async (id: string, data: UpdateCustomerRequest): Promise<ApiResponse<Customer>> => {
    const response = await axiosInstance.put(`/customers/${id}`, data);
    return response.data;
  },

  // Delete customer (soft delete)
  deleteCustomer: async (id: string): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.delete(`/customers/${id}`);
    return response.data;
  },

  // Restore deleted customer
  restoreCustomer: async (id: string): Promise<ApiResponse<Customer>> => {
    const response = await axiosInstance.post(`/customers/${id}/restore`);
    return response.data;
  },

  // Check if customer code exists
  checkCustomerCodeExists: async (code: string): Promise<ApiResponse<boolean>> => {
    const response = await axiosInstance.get(`/customers/check/code/${code}`);
    return response.data;
  },

  // Check if email exists
  checkEmailExists: async (email: string, excludeId?: string): Promise<ApiResponse<boolean>> => {
    const params = excludeId ? { excludeId } : undefined;
    const response = await axiosInstance.get(`/customers/check/email/${email}`, { params });
    return response.data;
  },

  // Search customers
  searchCustomers: async (request: CustomerSearchRequest): Promise<ApiResponse<CustomerListResponse>> => {
    const params = {
      keyword: request.keyword,
      customerType: request.customerType,
      status: request.status,
      includeDeleted: request.includeDeleted,
      page: request.page ?? 0,
      size: request.size ?? 20,
      sortBy: request.sortBy ?? 'createdAt',
      sortDirection: request.sortDirection ?? 'DESC'
    };
    const response = await axiosInstance.get('/customers', { params });
    return response.data;
  }
};
