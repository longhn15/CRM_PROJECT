package com.crm.retail.modules.user.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.user.dto.request.CreateDepartmentRequest;
import com.crm.retail.modules.user.dto.request.DepartmentSearchRequest;
import com.crm.retail.modules.user.dto.request.UpdateDepartmentRequest;
import com.crm.retail.modules.user.dto.response.DepartmentResponse;
import com.crm.retail.modules.user.entity.Department;
import com.crm.retail.modules.user.mapper.DepartmentMapper;
import com.crm.retail.modules.user.repository.DepartmentRepository;
import com.crm.retail.modules.user.repository.StaffProfileRepository;
import com.crm.retail.modules.user.service.DepartmentService;
import com.crm.retail.modules.user.specification.DepartmentSpecification;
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
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final StaffProfileRepository staffProfileRepository;
    private final DepartmentMapper departmentMapper;

    @Override
    @Transactional
    public DepartmentResponse createDepartment(CreateDepartmentRequest request) {
        if (departmentRepository.findByCode(request.getCode()).isPresent()) {
            throw new AppException(ErrorCode.DEPARTMENT_CODE_DUPLICATED);
        }

        Department department = departmentMapper.toEntity(request);
        department.setCreatedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));
        department.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));

        return departmentMapper.toResponse(departmentRepository.save(department));
    }

    @Override
    @Transactional
    public DepartmentResponse updateDepartment(String id, UpdateDepartmentRequest request) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));

        if (department.getDeletedAt() != null) {
            throw new AppException(ErrorCode.DEPARTMENT_ALREADY_DELETED);
        }

        department.setName(request.getName());
        department.setDescription(request.getDescription());
        department.setStatus(request.getStatus());
        department.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));

        return departmentMapper.toResponse(departmentRepository.save(department));
    }

    @Override
    public DepartmentResponse getDepartmentById(String id) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));
        return departmentMapper.toResponse(department);
    }

    @Override
    public List<DepartmentResponse> getAllDepartments() {
        return departmentRepository.findAllByDeletedAtIsNull().stream()
                .map(departmentMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public Page<DepartmentResponse> searchDepartments(DepartmentSearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<Department> spec = Specification.where(null);

        if (StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(Specification.where(DepartmentSpecification.hasCode(request.getKeyword()))
                    .or(DepartmentSpecification.hasName(request.getKeyword())));
        }

        if (request.getStatus() != null) {
            spec = spec.and(DepartmentSpecification.hasStatus(request.getStatus()));
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(DepartmentSpecification.isNotDeleted());
        } else {
            spec = spec.and(DepartmentSpecification.isDeleted());
        }

        return departmentRepository.findAll(spec, pageable)
                .map(departmentMapper::toResponse);
    }

    @Override
    @Transactional
    public void softDeleteDepartment(String id) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));

        if (department.getDeletedAt() != null) {
            throw new AppException(ErrorCode.DEPARTMENT_ALREADY_DELETED);
        }

        // Check if department has staff (only active staff, not soft-deleted)
        if (staffProfileRepository.existsByDepartmentIdAndDeletedAtIsNull(id)) {
            throw new AppException(ErrorCode.DEPARTMENT_HAS_STAFF);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String prefix = "__deleted__" + timestamp + "__";
        department.setCode(prefix + department.getCode());
        department.setName(prefix + department.getName());
        department.setDeletedAt(LocalDateTime.now());
        department.setDeletedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));
        departmentRepository.save(department);
    }

    @Override
    @Transactional
    public DepartmentResponse restoreDepartment(String id) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));

        if (department.getDeletedAt() == null) {
            throw new AppException(ErrorCode.DEPARTMENT_NOT_DELETED);
        }

        String originalCode = StringUtil.removeDeletedPrefix(department.getCode());
        String originalName = StringUtil.removeDeletedPrefix(department.getName());

        if (departmentRepository.existsByCode(originalCode)) {
            throw new AppException(ErrorCode.DEPARTMENT_CODE_DUPLICATED);
        }

        department.setCode(originalCode);
        department.setName(originalName);
        department.setDeletedAt(null);
        department.setDeletedBy(null);
        department.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));

        return departmentMapper.toResponse(departmentRepository.save(department));
    }
}
