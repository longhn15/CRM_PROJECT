package com.crm.retail.modules.customer.service;

import org.springframework.data.domain.Page;

import com.crm.retail.modules.customer.dto.request.CreateCustomerRequest;
import com.crm.retail.modules.customer.dto.request.CustomerSearchRequest;
import com.crm.retail.modules.customer.dto.request.UpdateCustomerRequest;
import com.crm.retail.modules.customer.dto.response.CustomerResponse;

public interface CustomerService {

    /**
     * Get all customers with pagination and search filters
     */
    Page<CustomerResponse> searchCustomers(CustomerSearchRequest request);

    /**
     * Get customer by ID
     */
    CustomerResponse getCustomerById(String id);

    /**
     * Create new customer
     */
    CustomerResponse createCustomer(CreateCustomerRequest request, String currentUserId);

    /**
     * Update customer information
     */
    CustomerResponse updateCustomer(String id, UpdateCustomerRequest request, String currentUserId);

    /**
     * Soft delete customer
     */
    void deleteCustomer(String id, String currentUserId);

    /**
     * Restore deleted customer
     */
    CustomerResponse restoreCustomer(String id, String currentUserId);

    /**
     * Get total count of active customers
     */
    long getTotalCustomers();

    /**
     * Check if customer code exists
     */
    boolean existsByCode(String code);

    /**
     * Check if email exists (excluding specified customer)
     */
    boolean existsByEmailAndIdNot(String email, String excludeId);
}
