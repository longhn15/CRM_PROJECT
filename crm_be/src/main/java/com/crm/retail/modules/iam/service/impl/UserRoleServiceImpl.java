package com.crm.retail.modules.iam.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.modules.iam.dto.request.AssignRolesRequest;
import com.crm.retail.modules.iam.dto.response.RoleResponse;
import com.crm.retail.modules.iam.entity.Role;
import com.crm.retail.modules.iam.entity.UserRole;
import com.crm.retail.modules.iam.mapper.RoleMapper;
import com.crm.retail.modules.iam.repository.RoleRepository;
import com.crm.retail.modules.iam.repository.UserRoleRepository;
import com.crm.retail.modules.iam.service.UserRoleService;
import com.crm.retail.modules.user.entity.User;
import com.crm.retail.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserRoleServiceImpl implements UserRoleService {

    private final UserRoleRepository userRoleRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RoleMapper roleMapper;

    @Override
    @Transactional
    public void assignRoles(String userId, AssignRolesRequest request) {
        // 1. Kiểm tra User tồn tại
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        // 2. Lấy danh sách Role hiện tại của User
        List<UserRole> currentRoles = userRoleRepository.findByUserId(userId);
        Set<String> currentRoleIds = currentRoles.stream()
                .map(ur -> ur.getRole().getId())
                .collect(Collectors.toSet());

        Set<String> targetRoleIds = request.getRoleIds();

        // 3. Xử lý xóa: Những Role có trong hiện tại nhưng KHÔNG có trong danh sách mới
        List<UserRole> toRemove = currentRoles.stream()
                .filter(ur -> !targetRoleIds.contains(ur.getRole().getId()))
                .collect(Collectors.toList());
        if (!toRemove.isEmpty()) {
            userRoleRepository.deleteAll(toRemove);
        }

        // 4. Xử lý thêm: Những Role có trong danh sách mới nhưng KHÔNG có trong hiện tại
        List<UserRole> toAdd = targetRoleIds.stream()
                .filter(roleId -> !currentRoleIds.contains(roleId))
                .map(roleId -> {
                    Role role = roleRepository.findById(roleId)
                            .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));
                    return UserRole.builder()
                            .user(user)
                            .role(role)
                            .build();
                })
                .collect(Collectors.toList());

        if (!toAdd.isEmpty()) {
            userRoleRepository.saveAll(toAdd);
        }
    }

    @Override
    public List<RoleResponse> getUserRoles(String userId) {
        if (!userRepository.existsById(userId)) {
            throw new AppException(ErrorCode.USER_NOT_FOUND);
        }

        return userRoleRepository.findByUserId(userId).stream()
                .filter(userRole -> userRole.getRole().getDeletedAt() == null)
                .map(userRole -> roleMapper.toResponse(userRole.getRole()))
                .collect(Collectors.toList());
    }
}
