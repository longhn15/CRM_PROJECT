package com.crm.retail.modules.customer.service.impl;

import com.crm.retail.common.exception.BusinessException;
import com.crm.retail.common.exception.ResourceNotFoundException;
import com.crm.retail.common.response.PageResponse;
import com.crm.retail.common.util.CodeGenerator;
import com.crm.retail.modules.customer.dto.request.CreateCustomerRequest;
import com.crm.retail.modules.customer.dto.request.UpdateCustomerRequest;
import com.crm.retail.modules.customer.dto.response.CustomerResponse;
import com.crm.retail.modules.customer.entity.Customer;
import com.crm.retail.modules.customer.mapper.CustomerMapper;
import com.crm.retail.modules.customer.repository.CustomerRepository;
import com.crm.retail.modules.customer.service.CustomerService;
import com.crm.retail.modules.user.entity.User;
import com.crm.retail.modules.user.repository.UserRepository;
import com.crm.retail.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final CustomerMapper customerMapper;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<CustomerResponse> getAll(String search, String status, Pageable pageable) {
        Page<CustomerResponse> page = customerRepository
                .searchCustomers(search, status, pageable)
                .map(customerMapper::toCustomerResponse);
        return PageResponse.from(page);
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerResponse getById(Long id) {
        return customerMapper.toCustomerResponse(findById(id));
    }

    @Override
    @Transactional
    public CustomerResponse create(CreateCustomerRequest request) {
        // Business rule: phone and email must be unique if provided
        if (StringUtils.hasText(request.getPhone()) && customerRepository.existsByPhone(request.getPhone())) {
            throw new BusinessException("PHONE_EXISTS", "Phone number already registered");
        }
        if (StringUtils.hasText(request.getEmail()) && customerRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("EMAIL_EXISTS", "Email already registered");
        }

        Long currentUserId = SecurityUtils.getCurrentUserId();
        User creator = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", currentUserId));

        Customer customer = Customer.builder()
                .customerCode(CodeGenerator.generate("CUS"))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .email(request.getEmail())
                .gender(request.getGender())
                .dateOfBirth(request.getDateOfBirth())
                .address(request.getAddress())
                .status("ACTIVE")
                .createdBy(creator)
                .build();

        return customerMapper.toCustomerResponse(customerRepository.save(customer));
    }

    @Override
    @Transactional
    public CustomerResponse update(Long id, UpdateCustomerRequest request) {
        Customer customer = findById(id);

        if (StringUtils.hasText(request.getPhone()) && !request.getPhone().equals(customer.getPhone())) {
            if (customerRepository.existsByPhone(request.getPhone())) {
                throw new BusinessException("PHONE_EXISTS", "Phone number already registered");
            }
            customer.setPhone(request.getPhone());
        }
        if (StringUtils.hasText(request.getEmail()) && !request.getEmail().equals(customer.getEmail())) {
            if (customerRepository.existsByEmail(request.getEmail())) {
                throw new BusinessException("EMAIL_EXISTS", "Email already registered");
            }
            customer.setEmail(request.getEmail());
        }
        if (StringUtils.hasText(request.getFullName())) customer.setFullName(request.getFullName());
        if (request.getGender() != null) customer.setGender(request.getGender());
        if (request.getDateOfBirth() != null) customer.setDateOfBirth(request.getDateOfBirth());
        if (request.getAddress() != null) customer.setAddress(request.getAddress());

        return customerMapper.toCustomerResponse(customerRepository.save(customer));
    }

    @Override
    @Transactional
    public void changeStatus(Long id, String status) {
        if (!status.equals("ACTIVE") && !status.equals("INACTIVE")) {
            throw new BusinessException("Invalid customer status: " + status);
        }
        Customer customer = findById(id);
        customer.setStatus(status);
        customerRepository.save(customer);
    }

    private Customer findById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", id));
    }
}
