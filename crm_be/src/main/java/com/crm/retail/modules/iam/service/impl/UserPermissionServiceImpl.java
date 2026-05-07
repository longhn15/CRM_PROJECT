package com.crm.retail.modules.iam.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.modules.iam.dto.request.AssignUserPermissionItem;
import com.crm.retail.modules.iam.dto.request.AssignUserPermissionsRequest;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;
import com.crm.retail.modules.iam.entity.Permission;
import com.crm.retail.modules.iam.entity.UserPermission;
import com.crm.retail.modules.iam.mapper.PermissionMapper;
import com.crm.retail.modules.iam.repository.PermissionRepository;
import com.crm.retail.modules.iam.repository.UserPermissionRepository;
import com.crm.retail.modules.iam.service.UserPermissionService;
import com.crm.retail.modules.user.entity.User;
import com.crm.retail.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserPermissionServiceImpl implements UserPermissionService {

    private final UserPermissionRepository userPermissionRepository;
    private final UserRepository userRepository;
    private final PermissionRepository permissionRepository;
    private final PermissionMapper permissionMapper;

    @Override
    @Transactional
    public void assignPermissions(String userId, AssignUserPermissionsRequest request) {
        // 1. Kiểm tra User tồn tại
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        // 2. Lấy danh sách UserPermission hiện tại
        List<UserPermission> currentList = userPermissionRepository.findByUserId(userId);
        Map<String, UserPermission> currentMap = currentList.stream()
                .collect(Collectors.toMap(up -> up.getPermission().getId(), up -> up));

        Set<AssignUserPermissionItem> targetItems = request.getPermissions();
        Map<String, Boolean> targetMap = targetItems.stream()
                .collect(Collectors.toMap(AssignUserPermissionItem::getPermissionId, AssignUserPermissionItem::getIsAllowed));

        // 3. Xử lý xóa: Có trong hiện tại nhưng KHÔNG có trong danh sách mới
        List<UserPermission> toRemove = currentList.stream()
                .filter(up -> !targetMap.containsKey(up.getPermission().getId()))
                .collect(Collectors.toList());

        if (!toRemove.isEmpty()) {
            userPermissionRepository.deleteAll(toRemove);
        }

        // 4. Xử lý thêm và cập nhật
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        List<UserPermission> toSave = new ArrayList<>();

        for (Map.Entry<String, Boolean> entry : targetMap.entrySet()) {
            String permissionId = entry.getKey();
            Boolean isAllowed = entry.getValue();

            if (currentMap.containsKey(permissionId)) {
                // Đã tồn tại, kiểm tra xem isAllowed có thay đổi không
                UserPermission existing = currentMap.get(permissionId);
                if (!existing.getIsAllowed().equals(isAllowed)) {
                    existing.setIsAllowed(isAllowed);
                    // Có thể cập nhật updatedBy nếu entity có trường đó, nhưng hiện tại chỉ có createdBy
                    toSave.add(existing);
                }
            } else {
                // Thêm mới
                Permission permission = permissionRepository.findById(permissionId)
                        .orElseThrow(() -> new AppException(ErrorCode.PERMISSION_NOT_FOUND));
                if (permission.getDeletedAt() != null) {
                    throw new AppException(ErrorCode.PERMISSION_ALREADY_DELETED);
                }

                UserPermission newUp = UserPermission.builder()
                        .user(user)
                        .permission(permission)
                        .isAllowed(isAllowed)
                        .createdBy(currentUserId)
                        .build();
                toSave.add(newUp);
            }
        }

        if (!toSave.isEmpty()) {
            userPermissionRepository.saveAll(toSave);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<PermissionResponse> getUserPermissions(String userId) {
        if (!userRepository.existsById(userId)) {
            throw new AppException(ErrorCode.USER_NOT_FOUND);
        }

        return userPermissionRepository.findByUserId(userId).stream()
                .filter(up -> up.getPermission().getDeletedAt() == null)
                .map(up -> {
                    PermissionResponse response = permissionMapper.toResponse(up.getPermission());
                    response.setIsAllowed(up.getIsAllowed());
                    return response;
                })
                .collect(Collectors.toList());
    }
}
