package com.crm.retail.modules.customer.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.modules.customer.constant.CustomerStatus;
import com.crm.retail.modules.customer.dto.request.CreateCustomerRequest;
import com.crm.retail.modules.customer.dto.request.CustomerSearchRequest;
import com.crm.retail.modules.customer.dto.request.UpdateCustomerRequest;
import com.crm.retail.modules.customer.dto.response.CustomerResponse;
import com.crm.retail.modules.customer.entity.Customer;
import com.crm.retail.modules.customer.entity.CustomerAddress;
import com.crm.retail.modules.customer.mapper.CustomerMapper;
import com.crm.retail.modules.customer.repository.CustomerRepository;
import com.crm.retail.modules.customer.specification.CustomerSpecification;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

// using AppException/ErrorCode for domain errors

@Service
@RequiredArgsConstructor
@Slf4j
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;
    private final CustomerMapper customerMapper;
    private final com.crm.retail.common.service.EmailService emailService;

    @Override
    @Transactional(readOnly = true)
    public Page<CustomerResponse> searchCustomers(CustomerSearchRequest request) {
        log.info("Searching customers with keyword: {}, type: {}, status: {}", 
            request.getKeyword(), request.getCustomerType(), request.getStatus());

        // Default pagination values
        int page = 0;
        if (request.getPage() != null) {
            page = request.getPage();
        }

        int size = 20;
        if (request.getSize() != null) {
            size = request.getSize();
        }
        String sortBy = request.getSortBy() != null ? request.getSortBy() : "createdAt";
        String sortDirection = request.getSortDirection() != null ? request.getSortDirection() : "DESC";

        Sort.Direction direction = "ASC".equalsIgnoreCase(sortDirection) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));

        Specification<Customer> spec = CustomerSpecification.all(
            request.getKeyword(),
            request.getCustomerType(),
            request.getStatus(),
            request.getIncludeDeleted()
        );

        Page<Customer> customers = customerRepository.findAll(spec, pageable);
        return customers.map(customerMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerResponse getCustomerById(String id) {
        log.info("Fetching customer with id: {}", id);

        Customer customer = customerRepository.findById(id)
            .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Customer not found with id: " + id));

        if (customer.getStatus() == CustomerStatus.DELETED) {
            throw new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Customer has been deleted");
        }

        return customerMapper.toResponse(customer);
    }

    @Override
    @Transactional
    public CustomerResponse createCustomer(CreateCustomerRequest request, String currentUserId) {
        log.info("Creating new customer");

        // Validate email uniqueness if provided
        if (request.getEmail() != null && !request.getEmail().isEmpty()) {
            if (customerRepository.existsByEmail(request.getEmail())) {
                throw new AppException(ErrorCode.VALIDATION_FAILED, "Email already exists: " + request.getEmail());
            }
        }

        // Validate phone uniqueness if provided (phone is unique at DB level)
        if (request.getPhone() != null && !request.getPhone().isEmpty()) {
            if (customerRepository.existsByPhone(request.getPhone())) {
                throw new AppException(ErrorCode.VALIDATION_FAILED, "Phone already exists: " + request.getPhone());
            }
        }

        Customer customer = customerMapper.toEntity(request);

        // Generate unique customer code with prefix CUS and 4-digit zero padding
        String generatedCode = generateNextCustomerCode();
        customer.setCode(generatedCode);
        // set createdBy/updatedBy for addresses if present
        if (customer.getAddresses() != null) {
            normalizeDefaultAddress(customer.getAddresses());
            for (CustomerAddress addr : customer.getAddresses()) {
                addr.setCreatedBy(currentUserId);
                addr.setUpdatedBy(currentUserId);
                addr.setCustomer(customer);
            }
        }
        customer.setStatus(CustomerStatus.ACTIVE);
        customer.setCreatedBy(currentUserId);
        customer.setUpdatedBy(currentUserId);

        Customer saved = customerRepository.save(customer);
        log.info("Customer created successfully with id: {}", saved.getId());

        // send notification email (non-blocking)
        if (saved.getEmail() != null && !saved.getEmail().isEmpty()) {
            try {
                String subject = "[CRM] Thông báo: Tài khoản khách hàng đã được tạo";
                String html = String.format(
                    "<p>Chào bạn,</p><p>Khách hàng <b>%s</b> đã được tạo trong hệ thống CRM với mã <b>%s</b>.</p><p>Nếu bạn không thực hiện yêu cầu này, vui lòng liên hệ quản trị viên.</p>",
                    saved.getFullName(), saved.getCode()
                );
                emailService.sendEmail(saved.getEmail(), subject, html);
            } catch (Exception ex) {
                log.warn("Failed to send notification email to {}: {}", saved.getEmail(), ex.getMessage());
            }
        }

        return customerMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public CustomerResponse updateCustomer(String id, UpdateCustomerRequest request, String currentUserId) {
        log.info("Updating customer with id: {}", id);

        Customer customer = customerRepository.findById(id)
            .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Customer not found with id: " + id));

        if (customer.getStatus() == CustomerStatus.DELETED) {
            throw new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Customer has been deleted");
        }

        // Validate email uniqueness if being updated
        if (request.getEmail() != null && !request.getEmail().isEmpty()) {
            if (customerRepository.existsByEmailAndIdNot(request.getEmail(), id)) {
                throw new AppException(ErrorCode.VALIDATION_FAILED, "Email already exists: " + request.getEmail());
            }
        }

        // Validate phone uniqueness if being updated
        if (request.getPhone() != null && !request.getPhone().isEmpty()) {
            if (customerRepository.existsByPhoneAndIdNot(request.getPhone(), id)) {
                throw new AppException(ErrorCode.VALIDATION_FAILED, "Phone already exists: " + request.getPhone());
            }
        }

        customerMapper.updateEntity(request, customer);

        if (request.getAddresses() != null) {
            List<CustomerAddress> addresses = customer.getAddresses();
            if (addresses == null) {
                addresses = new ArrayList<>();
                customer.setAddresses(addresses);
            } else {
                addresses.clear();
            }

            for (com.crm.retail.modules.customer.dto.request.CustomerAddressRequest addressRequest : request.getAddresses()) {
                CustomerAddress address = CustomerAddress.builder()
                    .recipientName(addressRequest.getRecipientName())
                    .phone(addressRequest.getPhone())
                    .addressLine(addressRequest.getAddressLine())
                    .ward(addressRequest.getWard())
                    .district(addressRequest.getDistrict())
                    .province(addressRequest.getProvince())
                    .isDefault(addressRequest.getIsDefault())
                    .customer(customer)
                    .createdBy(currentUserId)
                    .updatedBy(currentUserId)
                    .build();
                addresses.add(address);
            }

            normalizeDefaultAddress(addresses);
        }

        customer.setUpdatedBy(currentUserId);
        customer.setUpdatedAt(LocalDateTime.now());

        Customer updated = customerRepository.save(customer);
        log.info("Customer updated successfully with id: {}", updated.getId());

        return customerMapper.toResponse(updated);
    }

    @Override
    @Transactional
    public void deleteCustomer(String id, String currentUserId) {
        log.info("Soft deleting customer with id: {}", id);

        Customer customer = customerRepository.findById(id)
            .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Customer not found with id: " + id));

        if (customer.getStatus() == CustomerStatus.DELETED) {
            throw new AppException(ErrorCode.VALIDATION_FAILED, "Customer is already deleted");
        }

        customer.setStatus(CustomerStatus.DELETED);
        customer.setUpdatedBy(currentUserId);
        customer.setUpdatedAt(LocalDateTime.now());
        customerRepository.save(customer);

        log.info("Customer soft deleted successfully with id: {}", id);
    }

    @Override
    @Transactional
    public CustomerResponse restoreCustomer(String id, String currentUserId) {
        log.info("Restoring customer with id: {}", id);

        Customer customer = customerRepository.findById(id)
            .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Customer not found with id: " + id));

        if (customer.getStatus() != CustomerStatus.DELETED) {
            throw new AppException(ErrorCode.VALIDATION_FAILED, "Customer is not deleted");
        }

        customer.setStatus(CustomerStatus.ACTIVE);
        customer.setUpdatedBy(currentUserId);
        customer.setUpdatedAt(LocalDateTime.now());

        Customer restored = customerRepository.save(customer);
        log.info("Customer restored successfully with id: {}", restored.getId());

        return customerMapper.toResponse(restored);
    }

    @Override
    @Transactional(readOnly = true)
    public long getTotalCustomers() {
        return customerRepository.countByStatus(CustomerStatus.ACTIVE);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsByCode(String code) {
        return customerRepository.existsByCode(code);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsByEmailAndIdNot(String email, String excludeId) {
        return customerRepository.existsByEmailAndIdNot(email, excludeId);
    }

    /**
     * Generate next customer code with prefix CUS and 4-digit padding.
     * Example: CUS0001, CUS0002
     */
    private synchronized String generateNextCustomerCode() {
        final String prefix = "CUS";
        final int padding = 4;

        // Robust max-number extraction to handle legacy malformed codes like CUSABC.
        int max = 0;
        java.util.List<Customer> existing = customerRepository.findAllByCodeStartingWith(prefix);
        for (Customer c : existing) {
            String code = c.getCode();
            if (code == null || !code.startsWith(prefix)) {
                continue;
            }
            String numPart = code.substring(prefix.length());
            if (!numPart.matches("\\d+")) {
                continue;
            }
            try {
                int n = Integer.parseInt(numPart);
                if (n > max) {
                    max = n;
                }
            } catch (NumberFormatException ignored) {
                // ignore malformed large values
            }
        }

        int next = max + 1;
        String candidate = String.format(prefix + "%0" + padding + "d", next);
        while (customerRepository.existsByCode(candidate)) {
            next++;
            candidate = String.format(prefix + "%0" + padding + "d", next);
        }
        return candidate;
    }

    private void normalizeDefaultAddress(List<CustomerAddress> addresses) {
        if (addresses == null || addresses.isEmpty()) {
            return;
        }

        boolean defaultAssigned = false;
        for (CustomerAddress address : addresses) {
            boolean isDefault = Boolean.TRUE.equals(address.getIsDefault());
            if (isDefault && !defaultAssigned) {
                defaultAssigned = true;
                address.setIsDefault(true);
            } else {
                address.setIsDefault(false);
            }
        }

        if (!defaultAssigned) {
            addresses.get(0).setIsDefault(true);
        }
    }
}
