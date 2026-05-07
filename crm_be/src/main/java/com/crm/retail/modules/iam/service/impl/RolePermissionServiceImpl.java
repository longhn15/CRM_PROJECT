package com.crm.retail.modules.iam.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.modules.iam.dto.request.AssignPermissionsRequest;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;
import com.crm.retail.modules.iam.entity.Permission;
import com.crm.retail.modules.iam.entity.Role;
import com.crm.retail.modules.iam.entity.RolePermission;
import com.crm.retail.modules.iam.mapper.PermissionMapper;
import com.crm.retail.modules.iam.repository.PermissionRepository;
import com.crm.retail.modules.iam.repository.RolePermissionRepository;
import com.crm.retail.modules.iam.repository.RoleRepository;
import com.crm.retail.modules.iam.service.RolePermissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RolePermissionServiceImpl implements RolePermissionService {

    private final RolePermissionRepository rolePermissionRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final PermissionMapper permissionMapper;

    @Override
    @Transactional
    public void assignPermissions(String roleId, AssignPermissionsRequest request) {
        // 1. Kiểm tra Role tồn tại và chưa bị xóa
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));
        if (role.getDeletedAt() != null) {
            throw new AppException(ErrorCode.ROLE_ALREADY_DELETED);
        }

        // 2. Lấy danh sách Permission hiện tại của Role
        List<RolePermission> currentList = rolePermissionRepository.findByRoleId(roleId);
        Set<String> currentPermissionIds = currentList.stream()
                .map(rp -> rp.getPermission().getId())
                .collect(Collectors.toSet());

        Set<String> targetPermissionIds = request.getPermissionIds();

        // 3. Xử lý xóa: Permission có trong hiện tại nhưng KHÔNG có trong danh sách mới
        List<RolePermission> toRemove = currentList.stream()
                .filter(rp -> !targetPermissionIds.contains(rp.getPermission().getId()))
                .collect(Collectors.toList());
        if (!toRemove.isEmpty()) {
            rolePermissionRepository.deleteAll(toRemove);
        }

        // 4. Xử lý thêm: Permission có trong danh sách mới nhưng KHÔNG có trong hiện tại
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        List<RolePermission> toAdd = targetPermissionIds.stream()
                .filter(permissionId -> !currentPermissionIds.contains(permissionId))
                .map(permissionId -> {
                    Permission permission = permissionRepository.findById(permissionId)
                            .orElseThrow(() -> new AppException(ErrorCode.PERMISSION_NOT_FOUND));
                    if (permission.getDeletedAt() != null) {
                        throw new AppException(ErrorCode.PERMISSION_ALREADY_DELETED);
                    }
                    return RolePermission.builder()
                            .role(role)
                            .permission(permission)
                            .createdBy(currentUserId)
                            .build();
                })
                .collect(Collectors.toList());

        if (!toAdd.isEmpty()) {
            rolePermissionRepository.saveAll(toAdd);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<PermissionResponse> getRolePermissions(String roleId) {
        if (!roleRepository.existsById(roleId)) {
            throw new AppException(ErrorCode.ROLE_NOT_FOUND);
        }

        return rolePermissionRepository.findByRoleId(roleId).stream()
                .filter(rp -> rp.getPermission().getDeletedAt() == null)
                .map(rp -> permissionMapper.toResponse(rp.getPermission()))
                .collect(Collectors.toList());
    }
}
