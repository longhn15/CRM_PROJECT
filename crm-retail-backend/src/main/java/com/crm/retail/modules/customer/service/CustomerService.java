package com.crm.retail.modules.customer.service;

import com.crm.retail.common.response.PageResponse;
import com.crm.retail.modules.customer.dto.request.CreateCustomerRequest;
import com.crm.retail.modules.customer.dto.request.UpdateCustomerRequest;
import com.crm.retail.modules.customer.dto.response.CustomerResponse;
import org.springframework.data.domain.Pageable;

public interface CustomerService {
    PageResponse<CustomerResponse> getAll(String search, String status, Pageable pageable);
    CustomerResponse getById(Long id);
    CustomerResponse create(CreateCustomerRequest request);
    CustomerResponse update(Long id, UpdateCustomerRequest request);
    void changeStatus(Long id, String status);
}
