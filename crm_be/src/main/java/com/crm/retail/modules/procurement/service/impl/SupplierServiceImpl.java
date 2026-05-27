package com.crm.retail.modules.procurement.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.procurement.constant.SupplierStatus;
import com.crm.retail.modules.procurement.dto.request.CreateSupplierRequest;
import com.crm.retail.modules.procurement.dto.request.SupplierSearchRequest;
import com.crm.retail.modules.procurement.dto.request.UpdateSupplierRequest;
import com.crm.retail.modules.procurement.dto.response.SupplierResponse;
import com.crm.retail.modules.procurement.entity.Supplier;
import com.crm.retail.modules.procurement.mapper.SupplierMapper;
import com.crm.retail.modules.procurement.repository.SupplierRepository;
import com.crm.retail.modules.procurement.service.SupplierService;
import com.crm.retail.modules.procurement.specification.SupplierSpecification;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SupplierServiceImpl implements SupplierService {

    private final SupplierRepository supplierRepository;
    private final SupplierMapper supplierMapper;

    @Override
    @Transactional
    public SupplierResponse createSupplier(CreateSupplierRequest request) {
        if (supplierRepository.existsByCode(request.getCode())) {
            throw new AppException(ErrorCode.SUPPLIER_CODE_DUPLICATED);
        }
        if (StringUtils.hasText(request.getPhone()) && supplierRepository.existsByPhone(request.getPhone())) {
            throw new AppException(ErrorCode.SUPPLIER_PHONE_DUPLICATED);
        }
        if (StringUtils.hasText(request.getEmail()) && supplierRepository.existsByEmail(request.getEmail())) {
            throw new AppException(ErrorCode.SUPPLIER_EMAIL_DUPLICATED);
        }

        Supplier supplier = supplierMapper.toEntity(request);
        String currentUserId = SecurityUtils.getCurrentUserId().orElse("SYSTEM");
        supplier.setCreatedBy(currentUserId);
        supplier.setUpdatedBy(currentUserId);

        return supplierMapper.toResponse(supplierRepository.save(supplier));
    }

    @Override
    @Transactional
    public SupplierResponse updateSupplier(String id, UpdateSupplierRequest request) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.SUPPLIER_NOT_FOUND));

        if (supplier.getDeletedAt() != null) {
            throw new AppException(ErrorCode.SUPPLIER_ALREADY_DELETED);
        }

        if (StringUtils.hasText(request.getPhone()) && supplierRepository.existsByPhoneAndIdNot(request.getPhone(), id)) {
            throw new AppException(ErrorCode.SUPPLIER_PHONE_DUPLICATED);
        }
        if (StringUtils.hasText(request.getEmail()) && supplierRepository.existsByEmailAndIdNot(request.getEmail(), id)) {
            throw new AppException(ErrorCode.SUPPLIER_EMAIL_DUPLICATED);
        }

        supplier.setName(request.getName());
        supplier.setSupplierGroupId(request.getSupplierGroupId());
        supplier.setTaxCode(request.getTaxCode());
        supplier.setContactName(request.getContactName());
        supplier.setPhone(request.getPhone());
        supplier.setEmail(request.getEmail());
        supplier.setWebsite(request.getWebsite());
        supplier.setAddressLine(request.getAddressLine());
        supplier.setWard(request.getWard());
        supplier.setDistrict(request.getDistrict());
        supplier.setProvince(request.getProvince());
        supplier.setBankName(request.getBankName());
        supplier.setBankAccountNo(request.getBankAccountNo());
        supplier.setBankAccountName(request.getBankAccountName());
        supplier.setCurrencyCode(request.getCurrencyCode() != null ? request.getCurrencyCode() : "VND");
        supplier.setStatus(request.getStatus());
        supplier.setNote(request.getNote());
        supplier.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));

        return supplierMapper.toResponse(supplierRepository.save(supplier));
    }

    @Override
    public SupplierResponse getSupplierById(String id) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.SUPPLIER_NOT_FOUND));
        return supplierMapper.toResponse(supplier);
    }

    @Override
    public List<SupplierResponse> getAllSuppliers() {
        Specification<Supplier> spec = SupplierSpecification.isNotDeleted();
        return supplierRepository.findAll(spec).stream()
                .map(supplierMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public Page<SupplierResponse> searchSuppliers(SupplierSearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<Supplier> spec = Specification.where(null);

        if (StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(Specification.where(SupplierSpecification.hasCode(request.getKeyword()))
                    .or(SupplierSpecification.hasName(request.getKeyword())));
        }

        if (request.getStatus() != null) {
            spec = spec.and(SupplierSpecification.hasStatus(request.getStatus()));
        }

        if (StringUtils.hasText(request.getProvince())) {
            spec = spec.and(SupplierSpecification.hasProvince(request.getProvince()));
        }

        if (StringUtils.hasText(request.getDistrict())) {
            spec = spec.and(SupplierSpecification.hasDistrict(request.getDistrict()));
        }

        if (StringUtils.hasText(request.getWard())) {
            spec = spec.and(SupplierSpecification.hasWard(request.getWard()));
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(SupplierSpecification.isNotDeleted());
        } else {
            spec = spec.and(SupplierSpecification.isDeleted());
        }

        return supplierRepository.findAll(spec, pageable)
                .map(supplierMapper::toResponse);
    }

    @Override
    @Transactional
    public void softDeleteSupplier(String id) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.SUPPLIER_NOT_FOUND));

        if (supplier.getDeletedAt() != null) {
            throw new AppException(ErrorCode.SUPPLIER_ALREADY_DELETED);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String prefix = "__deleted__" + timestamp + "__";
        supplier.setCode(prefix + supplier.getCode());
        if (supplier.getPhone() != null) {
            supplier.setPhone(prefix + supplier.getPhone());
        }
        if (supplier.getEmail() != null) {
            supplier.setEmail(prefix + supplier.getEmail());
        }
        supplier.setDeletedAt(LocalDateTime.now());
        supplier.setDeletedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));

        supplierRepository.save(supplier);
    }

    @Override
    @Transactional
    public SupplierResponse restoreSupplier(String id) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.SUPPLIER_NOT_FOUND));

        if (supplier.getDeletedAt() == null) {
            throw new AppException(ErrorCode.SUPPLIER_NOT_DELETED);
        }

        String originalCode = StringUtil.removeDeletedPrefix(supplier.getCode());
        String originalPhone = supplier.getPhone() != null ? StringUtil.removeDeletedPrefix(supplier.getPhone()) : null;
        String originalEmail = supplier.getEmail() != null ? StringUtil.removeDeletedPrefix(supplier.getEmail()) : null;

        if (supplierRepository.existsByCode(originalCode)) {
            throw new AppException(ErrorCode.SUPPLIER_CODE_DUPLICATED);
        }
        if (StringUtils.hasText(originalPhone) && supplierRepository.existsByPhone(originalPhone)) {
            throw new AppException(ErrorCode.SUPPLIER_PHONE_DUPLICATED);
        }
        if (StringUtils.hasText(originalEmail) && supplierRepository.existsByEmail(originalEmail)) {
            throw new AppException(ErrorCode.SUPPLIER_EMAIL_DUPLICATED);
        }

        supplier.setCode(originalCode);
        supplier.setPhone(originalPhone);
        supplier.setEmail(originalEmail);
        supplier.setDeletedAt(null);
        supplier.setDeletedBy(null);
        supplier.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));

        return supplierMapper.toResponse(supplierRepository.save(supplier));
    }
}
