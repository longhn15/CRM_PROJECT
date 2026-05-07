package com.crm.retail.modules.user.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.exception.ValidationException;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.modules.user.dto.request.StaffSearchRequest;
import com.crm.retail.modules.user.dto.request.UpdateStaffRequest;
import com.crm.retail.modules.user.dto.response.StaffResponse;
import com.crm.retail.modules.user.entity.Department;
import com.crm.retail.modules.user.entity.StaffProfile;
import com.crm.retail.modules.user.mapper.StaffMapper;
import com.crm.retail.modules.user.repository.DepartmentRepository;
import com.crm.retail.modules.user.repository.StaffProfileRepository;
import com.crm.retail.modules.user.specification.StaffSpecification;
import com.crm.retail.modules.user.service.StaffService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class StaffServiceImpl implements StaffService {

    private final StaffProfileRepository staffProfileRepository;
    private final DepartmentRepository departmentRepository;
    private final StaffMapper staffMapper;

    @Override
    @Transactional(readOnly = true)
    public Page<StaffResponse> searchStaffs(StaffSearchRequest request) {
        Specification<StaffProfile> spec = Specification.where(null);

        if (request.getStatus() != null) {
            spec = spec.and(StaffSpecification.hasStatus(request.getStatus()));
        }

        if (StringUtils.hasText(request.getPhone())) {
            spec = spec.and(StaffSpecification.hasPhone(request.getPhone()));
        }

        if (StringUtils.hasText(request.getKeyword())) {
            List<String> fullTextIds = staffProfileRepository.findIdsByFullText(request.getKeyword());
            
            Specification<StaffProfile> keywordSpec = StaffSpecification.hasEmployeeCode(request.getKeyword())
                    .or(StaffSpecification.employeeCodeLike(request.getKeyword()))
                    .or(StaffSpecification.fullNameLike(request.getKeyword()));

            if (!fullTextIds.isEmpty()) {
                keywordSpec = keywordSpec.or(StaffSpecification.hasIdsIn(fullTextIds));
            }
            spec = spec.and(keywordSpec);
        }

        if (StringUtils.hasText(request.getDepartmentId())) {
            spec = spec.and(StaffSpecification.hasDepartmentId(request.getDepartmentId()));
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(StaffSpecification.isNotDeleted());
        } else {
            spec = spec.and(StaffSpecification.isDeleted());
        }

        Pageable pageable = PageRequest.of(
                request.getPage() - 1, 
                request.getSize(), 
                Sort.by(Sort.Direction.ASC, "createdAt")
        );

        return staffProfileRepository.findAll(spec, pageable).map(staffMapper::toResponse);
    }

    @Override
    @Transactional
    public StaffResponse updateStaff(String id, UpdateStaffRequest request) {
        StaffProfile profile = staffProfileRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        if (profile.getDeletedAt() != null) {
            throw new AppException(ErrorCode.USER_ALREADY_DELETED);
        }

        // Validate uniqueness
        java.util.Map<String, String> errors = new java.util.HashMap<>();
        if (StringUtils.hasText(request.getPhone()) && !request.getPhone().equals(profile.getPhone())) {
            if (staffProfileRepository.existsByPhone(request.getPhone())) {
                errors.put("phone", "Số điện thoại đã tồn tại trên hệ thống");
            }
        }

        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }

        // Map updates
        staffMapper.updateStaff(profile, request);

        // Update department if changed
        if (StringUtils.hasText(request.getDepartmentId())) {
            Department department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));
            profile.setDepartment(department);
        } else {
            profile.setDepartment(null);
        }

        profile.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        profile = staffProfileRepository.save(profile);

        return staffMapper.toResponse(profile);
    }
}
