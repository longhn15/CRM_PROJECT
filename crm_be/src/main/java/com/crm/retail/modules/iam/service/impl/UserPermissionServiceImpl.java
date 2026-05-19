package com.crm.retail.modules.iam.service.impl;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.modules.audit.service.AuditLogService;
import com.crm.retail.modules.iam.constant.OverrideType;
import com.crm.retail.modules.iam.dto.request.AssignUserPermissionItem;
import com.crm.retail.modules.iam.dto.request.AssignUserPermissionsRequest;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;
import com.crm.retail.modules.iam.dto.response.UserPermissionsResponse;
import com.crm.retail.modules.iam.entity.Permission;
import com.crm.retail.modules.iam.entity.UserPermission;
import com.crm.retail.modules.iam.mapper.PermissionMapper;
import com.crm.retail.modules.iam.repository.PermissionRepository;
import com.crm.retail.modules.iam.repository.UserPermissionRepository;
import com.crm.retail.modules.iam.service.PermissionEvaluationService;
import com.crm.retail.modules.iam.service.UserPermissionService;
import com.crm.retail.modules.user.entity.User;
import com.crm.retail.modules.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserPermissionServiceImpl implements UserPermissionService {

    private final UserPermissionRepository userPermissionRepository;
    private final UserRepository userRepository;
    private final PermissionRepository permissionRepository;
    private final PermissionMapper permissionMapper;
    private final PermissionEvaluationService permissionEvaluationService;
    private final AuditLogService auditLogService;

    @Override
    @Transactional
    public void assignPermissions(String userId, AssignUserPermissionsRequest request) {
        // DEBUG: Log incoming request
        System.out.println("[UserPermissionServiceImpl] === SAVE PERMISSIONS START ===");
        System.out.println("[UserPermissionServiceImpl] userId: " + userId);
        System.out.println("[UserPermissionServiceImpl] Total permissions in request: " + request.getPermissions().size());
        request.getPermissions().forEach(item -> 
            System.out.println("[UserPermissionServiceImpl] - permissionId: " + item.getPermissionId() + ", overrideType: " + item.getOverrideType())
        );
        
        // 1. Kiểm tra User tồn tại
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        // 2. Lấy danh sách UserPermission hiện tại
        List<UserPermission> currentList = userPermissionRepository.findByUserId(userId);
        Map<String, UserPermission> currentMap = currentList.stream()
                .collect(Collectors.toMap(up -> up.getPermission().getId(), up -> up));

        Set<AssignUserPermissionItem> targetItems = request.getPermissions();
        Map<String, OverrideType> targetMap = targetItems.stream()
                .collect(Collectors.toMap(AssignUserPermissionItem::getPermissionId, AssignUserPermissionItem::getOverrideType));

        // 3. Xử lý xóa: Có trong hiện tại nhưng KHÔNG có trong danh sách mới
        List<UserPermission> toRemove = currentList.stream()
                .filter(up -> !targetMap.containsKey(up.getPermission().getId()))
                .collect(Collectors.toList());

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);

        if (!toRemove.isEmpty()) {
            // Audit logging for removed permissions
            String currentUsername = "System"; // TODO: Get actual username
            for (UserPermission removed : toRemove) {
                auditLogService.logUserPermissionAction(
                    currentUserId,
                    currentUsername,
                    "REVOKE",
                    user.getId(),
                    removed.getPermission().getId(),
                    removed.getPermission().getName(),
                    removed.getOverrideType().toString(),
                    removed.getOverrideType().toString(),
                    null,
                    String.format("Revoked permission override for user %s", user.getUsername()),
                    null, // TODO: Get IP address
                    null  // TODO: Get user agent
                );
            }

            userPermissionRepository.deleteAll(toRemove);
            System.out.println("[UserPermissionServiceImpl] Deleted " + toRemove.size() + " permissions");
        }

        // 4. Xử lý thêm và cập nhật
        List<UserPermission> toSave = new ArrayList<>();

        for (Map.Entry<String, OverrideType> entry : targetMap.entrySet()) {
            String permissionId = entry.getKey();
            OverrideType overrideType = entry.getValue();

            if (currentMap.containsKey(permissionId)) {
                // Đã tồn tại, kiểm tra xem overrideType có thay đổi không
                UserPermission existing = currentMap.get(permissionId);
                if (!existing.getOverrideType().equals(overrideType)) {
                    existing.setOverrideType(overrideType);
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
                        .overrideType(overrideType)
                        .createdBy(currentUserId)
                        .build();
                toSave.add(newUp);
            }
        }

        if (!toSave.isEmpty()) {
            userPermissionRepository.saveAll(toSave);
            
            System.out.println("[UserPermissionServiceImpl] Saved " + toSave.size() + " permissions");
            toSave.forEach(up -> 
                System.out.println("[UserPermissionServiceImpl] - permissionId: " + up.getPermission().getId() + ", overrideType: " + up.getOverrideType())
            );

            // Audit logging for new and updated permissions
            String currentUsername = "System"; // TODO: Get actual username
            for (UserPermission saved : toSave) {
                String action = currentMap.containsKey(saved.getPermission().getId()) ? "UPDATE" : "ASSIGN";
                String oldValue = action.equals("UPDATE") ?
                    currentMap.get(saved.getPermission().getId()).getOverrideType().toString() : null;

                auditLogService.logUserPermissionAction(
                    currentUserId,
                    currentUsername,
                    action,
                    user.getId(),
                    saved.getPermission().getId(),
                    saved.getPermission().getName(),
                    saved.getOverrideType().toString(),
                    oldValue,
                    saved.getOverrideType().toString(),
                    String.format("%s permission override for user %s", action.toLowerCase(), user.getUsername()),
                    null, // TODO: Get IP address
                    null  // TODO: Get user agent
                );
            }
        }
        
        System.out.println("[UserPermissionServiceImpl] === SAVE PERMISSIONS COMPLETE ===");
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
                    response.setOverrideType(up.getOverrideType());
                    return response;
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public UserPermissionsResponse getUserPermissionOverview(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        Set<String> effectivePermissions = permissionEvaluationService.getEffectivePermissions(userId);
        Set<String> inheritedPermissions = permissionEvaluationService.getInheritedPermissions(userId);

        Map<String, List<String>> sourceRolesByPermission = new HashMap<>();
        if (user.getUserRoles() != null) {
            user.getUserRoles().stream()
                    .filter(userRole -> userRole.getRole() != null)
                    .forEach(userRole -> {
                        String roleName = userRole.getRole().getName();
                        if (userRole.getRole().getRolePermissions() != null) {
                            userRole.getRole().getRolePermissions().stream()
                                    .filter(rolePerm -> rolePerm.getPermission() != null)
                                    .forEach(rolePerm -> {
                                        String permissionCode = rolePerm.getPermission().getCode();
                                        sourceRolesByPermission.computeIfAbsent(permissionCode, key -> new ArrayList<>())
                                                .add(roleName);
                                    });
                        }
                    });
        }

        List<UserPermissionsResponse.PermissionInfo> inheritedList = inheritedPermissions.stream()
                .map(permissionCode -> {
                    Optional<Permission> permission = permissionRepository.findByCode(permissionCode);
                    return UserPermissionsResponse.PermissionInfo.builder()
                            .permissionId(permission.map(Permission::getId).orElse(null))
                            .permissionCode(permissionCode)
                            .permissionName(permission.map(Permission::getName).orElse(null))
                            .resourceName(permission.map(Permission::getResource).map(r -> r.getName()).orElse(null))
                            .actionName(permission.map(Permission::getAction).map(a -> a.getName()).orElse(null))
                            .sourceRoles(sourceRolesByPermission.getOrDefault(permissionCode, Collections.emptyList()))
                            .build();
                })
                .collect(Collectors.toList());

        List<UserPermissionsResponse.PermissionOverrideInfo> overriddenList = userPermissionRepository.findByUserId(userId).stream()
                .filter(up -> up.getOverrideType() != OverrideType.INHERIT)
                .filter(up -> up.getPermission() != null && up.getPermission().getDeletedAt() == null)
                .map(up -> UserPermissionsResponse.PermissionOverrideInfo.builder()
                        .permissionId(up.getPermission().getId())
                        .permissionCode(up.getPermission().getCode())
                        .permissionName(up.getPermission().getName())
                        .resourceName(up.getPermission().getResource() != null ? up.getPermission().getResource().getName() : null)
                        .actionName(up.getPermission().getAction() != null ? up.getPermission().getAction().getName() : null)
                        .overrideType(up.getOverrideType().name())
                        .reason(null)
                        .createdAt(up.getCreatedAt() != null ? up.getCreatedAt().toString() : null)
                        .build())
                .collect(Collectors.toList());

        return UserPermissionsResponse.builder()
                .userId(user.getId())
                .userName(user.getUsername())
                .inheritedPermissions(inheritedList)
                .overriddenPermissions(overriddenList)
                .effectivePermissions(new ArrayList<>(effectivePermissions))
                .inheritedCount(inheritedList.size())
                .overriddenCount(overriddenList.size())
                .effectiveCount(effectivePermissions.size())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public UserPermissionsResponse getUserPermissionOverview(String userId, String keyword, String moduleFilter) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        // Get all permissions from database, filtered by keyword and moduleFilter
        List<Permission> allPermissions = permissionRepository.findAllByDeletedAtIsNull();
        
        // Apply keyword filter (search in resource name, action name, permission name, permission code)
        if (keyword != null && !keyword.isEmpty()) {
            String lowerKeyword = keyword.toLowerCase();
            allPermissions = allPermissions.stream()
                    .filter(p -> {
                        String resourceName = p.getResource() != null ? p.getResource().getName().toLowerCase() : "";
                        String actionName = p.getAction() != null ? p.getAction().getName().toLowerCase() : "";
                        String permissionName = p.getName().toLowerCase();
                        String permissionCode = p.getCode().toLowerCase();
                        return resourceName.contains(lowerKeyword) 
                            || actionName.contains(lowerKeyword)
                            || permissionName.contains(lowerKeyword)
                            || permissionCode.contains(lowerKeyword);
                    })
                    .collect(Collectors.toList());
        }

        // Apply moduleFilter
        if (moduleFilter != null && !moduleFilter.isEmpty() && !moduleFilter.equals("ALL")) {
            String finalModuleFilter = moduleFilter;
            allPermissions = allPermissions.stream()
                    .filter(p -> p.getResource() != null 
                            && p.getResource().getModule() != null
                            && p.getResource().getModule().getName().equals(finalModuleFilter))
                    .collect(Collectors.toList());
        }

        // Get user's role-based inherited permissions
        Set<String> inheritedPermissions = permissionEvaluationService.getInheritedPermissions(userId);
        
        // Get user's direct overrides from UserPermission table
        List<UserPermission> userOverrides = userPermissionRepository.findByUserId(userId);
        Map<String, OverrideType> overrideMap = userOverrides.stream()
                .collect(Collectors.toMap(up -> up.getPermission().getId(), UserPermission::getOverrideType));

        // Build source roles map
        Map<String, List<String>> sourceRolesByPermission = new HashMap<>();
        if (user.getUserRoles() != null) {
            user.getUserRoles().stream()
                    .filter(userRole -> userRole.getRole() != null)
                    .forEach(userRole -> {
                        String roleName = userRole.getRole().getName();
                        if (userRole.getRole().getRolePermissions() != null) {
                            userRole.getRole().getRolePermissions().stream()
                                    .filter(rolePerm -> rolePerm.getPermission() != null)
                                    .forEach(rolePerm -> {
                                        String permissionCode = rolePerm.getPermission().getCode();
                                        sourceRolesByPermission.computeIfAbsent(permissionCode, key -> new ArrayList<>())
                                                .add(roleName);
                                    });
                        }
                    });
        }

        // Build inherited and overridden lists from filtered permissions
        List<UserPermissionsResponse.PermissionInfo> inheritedList = new ArrayList<>();
        List<UserPermissionsResponse.PermissionOverrideInfo> overriddenList = new ArrayList<>();

        for (Permission permission : allPermissions) {
            OverrideType overrideType = overrideMap.get(permission.getId());
            
            // Check if permission is inherited from roles
            boolean isInherited = inheritedPermissions.contains(permission.getCode());
            
            if (overrideType != null && overrideType != OverrideType.INHERIT) {
                // This permission has a user override
                overriddenList.add(UserPermissionsResponse.PermissionOverrideInfo.builder()
                        .permissionId(permission.getId())
                        .permissionCode(permission.getCode())
                        .permissionName(permission.getName())
                        .resourceName(permission.getResource() != null ? permission.getResource().getName() : null)
                        .actionName(permission.getAction() != null ? permission.getAction().getName() : null)
                        .overrideType(overrideType.name())
                        .reason(null)
                        .build());
            } else if (isInherited) {
                // This permission is inherited from roles
                inheritedList.add(UserPermissionsResponse.PermissionInfo.builder()
                        .permissionId(permission.getId())
                        .permissionCode(permission.getCode())
                        .permissionName(permission.getName())
                        .resourceName(permission.getResource() != null ? permission.getResource().getName() : null)
                        .actionName(permission.getAction() != null ? permission.getAction().getName() : null)
                        .sourceRoles(sourceRolesByPermission.getOrDefault(permission.getCode(), Collections.emptyList()))
                        .build());
            } else {
                // This permission is neither inherited nor overridden - add to inherited list as INHERIT type
                inheritedList.add(UserPermissionsResponse.PermissionInfo.builder()
                        .permissionId(permission.getId())
                        .permissionCode(permission.getCode())
                        .permissionName(permission.getName())
                        .resourceName(permission.getResource() != null ? permission.getResource().getName() : null)
                        .actionName(permission.getAction() != null ? permission.getAction().getName() : null)
                        .sourceRoles(Collections.emptyList())
                        .build());
            }
        }

        return UserPermissionsResponse.builder()
                .userId(user.getId())
                .userName(user.getUsername())
                .inheritedPermissions(inheritedList)
                .overriddenPermissions(overriddenList)
                .effectivePermissions(new ArrayList<>()) // Not needed for filtered view
                .inheritedCount(inheritedList.size())
                .overriddenCount(overriddenList.size())
                .effectiveCount(inheritedList.size() + overriddenList.size())
                .build();
    }
}
