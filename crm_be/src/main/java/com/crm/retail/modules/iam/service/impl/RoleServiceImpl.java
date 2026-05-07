package com.crm.retail.modules.iam.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.iam.dto.request.CreateRoleRequest;
import com.crm.retail.modules.iam.dto.request.RoleSearchRequest;
import com.crm.retail.modules.iam.dto.request.UpdateRoleRequest;
import com.crm.retail.modules.iam.dto.response.RoleResponse;
import com.crm.retail.modules.iam.entity.Role;
import com.crm.retail.modules.iam.mapper.RoleMapper;
import com.crm.retail.modules.iam.repository.RoleRepository;
import com.crm.retail.modules.iam.repository.UserRoleRepository;
import com.crm.retail.modules.iam.service.RoleService;
import com.crm.retail.modules.iam.specification.RoleSpecification;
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
import java.time.ZoneOffset;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoleServiceImpl implements RoleService {

    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final RoleMapper roleMapper;

    @Override
    @Transactional
    public RoleResponse createRole(CreateRoleRequest request) {
        if (roleRepository.existsByCode(request.getCode())) {
            throw new AppException(ErrorCode.ROLE_CODE_DUPLICATED);
        }

        Role role = roleMapper.toEntity(request);

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        role.setCreatedBy(currentUserId);

        role = roleRepository.save(role);

        return roleMapper.toResponse(role);
    }

    @Override
    public List<RoleResponse> getAllRoles() {
        return roleRepository.findAllByDeletedAtIsNull().stream()
                .map(roleMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public Page<RoleResponse> searchRoles(RoleSearchRequest request) {
        // Mặc định sort theo createdAt tăng dần (ASC) - Cũ ở đầu
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.ASC, "createdAt"));

        // Lắp ghép Specification thủ công dựa trên request
        Specification<Role> spec = Specification.where(null);

        if (StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(RoleSpecification.hasKeyword(request.getKeyword()));
        }

        if (request.getStatus() != null) {
            spec = spec.and(RoleSpecification.hasStatus(request.getStatus()));
        }

        // Mặc định lọc bỏ các role đã xóa trừ khi có yêu cầu includeDeleted = true
        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(RoleSpecification.isNotDeleted());
        } else {
            spec = spec.and(RoleSpecification.isDeleted());
        }

        return roleRepository.findAll(spec, pageable)
                .map(roleMapper::toResponse);
    }

    @Override
    public RoleResponse getRoleById(String id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));
        return roleMapper.toResponse(role);
    }

    @Override
    @Transactional
    public RoleResponse updateRole(String id, UpdateRoleRequest request) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));

        // Không cho phép sửa Role đã bị xóa mềm
        if (role.getDeletedAt() != null) {
            throw new AppException(ErrorCode.ROLE_NOT_FOUND);
        }

        roleMapper.updateRole(role, request);

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        role.setUpdatedBy(currentUserId);
        role.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));

        return roleMapper.toResponse(roleRepository.save(role));
    }

    @Override
    @Transactional
    public void deleteRole(String id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));

        if (role.getDeletedAt() != null) {
            throw new AppException(ErrorCode.ROLE_NOT_FOUND);
        }

        if (userRoleRepository.existsByRoleIdAndUserDeletedAtIsNull(id)) {
            throw new AppException(ErrorCode.ROLE_HAS_USERS);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        String prefix = "__deleted__" + timestamp + "__";

        role.setCode(prefix + role.getCode());
        role.setName(prefix + role.getName());
        role.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        role.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        role.setDeletedBy(currentUserId);
        role.setUpdatedBy(currentUserId);

        roleRepository.save(role);
    }

    @Override
    @Transactional
    public RoleResponse restoreRole(String id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));

        if (role.getDeletedAt() == null) {
            return roleMapper.toResponse(role);
        }

        String originalCode = StringUtil.removeDeletedPrefix(role.getCode());
        String originalName = StringUtil.removeDeletedPrefix(role.getName());

        if (roleRepository.existsByCode(originalCode)) {
            throw new AppException(ErrorCode.ROLE_CODE_DUPLICATED);
        }

        role.setCode(originalCode);
        role.setName(originalName);
        role.setDeletedAt(null);
        role.setDeletedBy(null);

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        role.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        role.setUpdatedBy(currentUserId);

        return roleMapper.toResponse(roleRepository.save(role));
    }
}
