package com.crm.retail.modules.customer.controller;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.modules.customer.dto.request.CreateCustomerRequest;
import com.crm.retail.modules.customer.dto.request.CustomerSearchRequest;
import com.crm.retail.modules.customer.dto.request.UpdateCustomerRequest;
import com.crm.retail.modules.customer.dto.response.CustomerResponse;
import com.crm.retail.modules.customer.service.CustomerService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @GetMapping
    @PreAuthorize("hasAuthority('CUSTOMER:READ')")
    public ApiSuccessResponse<Page<CustomerResponse>> searchCustomers(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) String customerType,
        @RequestParam(required = false) String status,
        @RequestParam(defaultValue = "false") Boolean includeDeleted,
        @RequestParam(defaultValue = "0") Integer page,
        @RequestParam(defaultValue = "20") Integer size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "DESC") String sortDirection
    ) {
        CustomerSearchRequest request = CustomerSearchRequest.builder()
            .keyword(keyword)
            .customerType(customerType)
            .status(status)
            .includeDeleted(includeDeleted)
            .page(page)
            .size(size)
            .sortBy(sortBy)
            .sortDirection(sortDirection)
            .build();

        return ApiSuccessResponse.of(customerService.searchCustomers(request));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('CUSTOMER:READ')")
    public ApiSuccessResponse<CustomerResponse> getCustomerById(@PathVariable String id) {
        return ApiSuccessResponse.of(customerService.getCustomerById(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('CUSTOMER:CREATE')")
    public ResponseEntity<ApiSuccessResponse<CustomerResponse>> createCustomer(
        @Valid @RequestBody CreateCustomerRequest request,
        Authentication authentication
    ) {
        String currentUserId = SecurityUtils.getCurrentUserId()
            .orElseThrow(() -> new AppException(ErrorCode.UNAUTHORIZED));
        CustomerResponse response = customerService.createCustomer(request, currentUserId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiSuccessResponse.of(response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('CUSTOMER:UPDATE')")
    public ApiSuccessResponse<CustomerResponse> updateCustomer(
        @PathVariable String id,
        @Valid @RequestBody UpdateCustomerRequest request,
        Authentication authentication
    ) {
        String currentUserId = SecurityUtils.getCurrentUserId()
            .orElseThrow(() -> new AppException(ErrorCode.UNAUTHORIZED));
        return ApiSuccessResponse.of(customerService.updateCustomer(id, request, currentUserId));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('CUSTOMER:DELETE')")
    public ResponseEntity<ApiSuccessResponse<Void>> deleteCustomer(
        @PathVariable String id,
        Authentication authentication
    ) {
        String currentUserId = SecurityUtils.getCurrentUserId()
            .orElseThrow(() -> new AppException(ErrorCode.UNAUTHORIZED));
        customerService.deleteCustomer(id, currentUserId);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('CUSTOMER:DELETE')")
    public ApiSuccessResponse<CustomerResponse> restoreCustomer(
        @PathVariable String id,
        Authentication authentication
    ) {
        String currentUserId = SecurityUtils.getCurrentUserId()
            .orElseThrow(() -> new AppException(ErrorCode.UNAUTHORIZED));
        return ApiSuccessResponse.of(customerService.restoreCustomer(id, currentUserId));
    }

    @GetMapping("/check/code/{code}")
    @PreAuthorize("hasAuthority('CUSTOMER:READ')")
    public ApiSuccessResponse<Boolean> checkCustomerCodeExists(@PathVariable String code) {
        return ApiSuccessResponse.of(customerService.existsByCode(code));
    }

    @GetMapping("/check/email/{email}")
    @PreAuthorize("hasAuthority('CUSTOMER:READ')")
    public ApiSuccessResponse<Boolean> checkEmailExists(
        @PathVariable String email,
        @RequestParam(required = false) String excludeId
    ) {
        if (excludeId != null) {
            return ApiSuccessResponse.of(customerService.existsByEmailAndIdNot(email, excludeId));
        }
        return ApiSuccessResponse.of(false);
    }
}
