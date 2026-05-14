package com.crm.retail.modules.iam.service.impl;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.crm.retail.modules.iam.constant.OverrideType;
import com.crm.retail.modules.iam.entity.RolePermission;
import com.crm.retail.modules.iam.entity.UserPermission;
import com.crm.retail.modules.iam.entity.UserRole;
import com.crm.retail.modules.iam.repository.RolePermissionRepository;
import com.crm.retail.modules.iam.repository.UserPermissionRepository;
import com.crm.retail.modules.iam.repository.UserRoleRepository;
import com.crm.retail.modules.iam.service.PermissionEvaluationService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Triển khai dịch vụ đánh giá quyền
 *
 * THUẬT TOÁN GIẢI QUYẾT QUYỀN (Permission Resolution):
 * ========================================================
 *
 * Bước 1: Kiểm tra ghi đè quyền cá nhân (UserPermission)
 *   - Nếu người dùng có ghi đè ALLOW → CÓ QUYỀN
 *   - Nếu người dùng có ghi đè DENY → KHÔNG CÓ QUYỀN
 *   - Nếu INHERIT → Tiếp tục bước 2
 *
 * Bước 2: Kiểm tra quyền từ vai trò (RolePermission)
 *   - Lấy tất cả vai trò gán cho người dùng
 *   - Với mỗi vai trò, lấy tất cả quyền
 *   - Nếu bất kỳ vai trò nào có quyền → CÓ QUYỀN
 *   - Nếu không có vai trò nào có → KHÔNG CÓ QUYỀN
 *
 * VÍ DỤ:
 * ======
 * Người A được gán vai trò: Manager, Staff
 * Manager có: order.view, order.create, order.delete
 * Staff có: order.view, order.create
 *
 * Ghi đè cá nhân:
 * - order.delete = DENY (thậm chí Manager cũng không xóa được)
 *
 * Kết quả:
 * - order.view → CÓ QUYỀN (từ Manager hoặc Staff)
 * - order.create → CÓ QUYỀN (từ Manager hoặc Staff)
 * - order.delete → KHÔNG CÓ QUYỀN (bị ghi đè DENY)
 * - user.view → KHÔNG CÓ QUYỀN (không có vai trò nào có)
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class PermissionEvaluationServiceImpl implements PermissionEvaluationService {

    private final UserRoleRepository userRoleRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private final UserPermissionRepository userPermissionRepository;

    /**
     * Kiểm tra người dùng có quyền cụ thể hay không
     * Kết quả được cache 5 phút
     */
    @Override
    @Cacheable(
            value = "user_permissions",
            key = "#userId",
            cacheManager = "cacheManager"
    )
    public boolean hasPermission(String userId, String permissionCode) {
        log.debug("[PERMISSION] Checking permission '{}' for user '{}'", permissionCode, userId);

        Set<String> effectivePermissions = getEffectivePermissions(userId);
        boolean hasAccess = effectivePermissions.contains(permissionCode);

        log.debug("[PERMISSION] User '{}' has permission '{}': {}", userId, permissionCode, hasAccess);
        return hasAccess;
    }

    /**
     * Kiểm tra người dùng có quyền theo resource + action
     */
    @Override
    public boolean hasPermission(String userId, String resource, String action) {
        // Chuyển đổi thành mã quyền: resource.action (lowercase)
        // Ví dụ: "ORDER", "VIEW" → "order.view"
        String permissionCode = resource.toLowerCase() + "." + action.toLowerCase();
        return hasPermission(userId, permissionCode);
    }

    /**
     * Lấy tất cả quyền có hiệu lực của người dùng
     * Áp dụng ghi đè cá nhân + quyền từ vai trò
     */
    @Override
    @Cacheable(
            value = "user_effective_permissions",
            key = "#userId",
            cacheManager = "cacheManager"
    )
    public Set<String> getEffectivePermissions(String userId) {
        log.debug("[PERMISSION] Computing effective permissions for user '{}'", userId);

        Set<String> effectivePermissions = new HashSet<>();

        // Bước 1: Lấy tất cả quyền từ vai trò
        Set<String> inheritedPermissions = getInheritedPermissions(userId);
        effectivePermissions.addAll(inheritedPermissions);

        // Bước 2: Áp dụng ghi đè cá nhân
        List<UserPermission> userPermissions = userPermissionRepository.findByUserId(userId);

        for (UserPermission userPerm : userPermissions) {
            String permissionCode = userPerm.getPermission().getCode();

            if (userPerm.getOverrideType() == OverrideType.ALLOW) {
                // Ghi đè ALLOW - cấp quyền trực tiếp
                effectivePermissions.add(permissionCode);
            } else if (userPerm.getOverrideType() == OverrideType.DENY) {
                // Ghi đè DENY - từ chối quyền (bỏ ra khỏi tập hợp)
                effectivePermissions.remove(permissionCode);
            }
            // INHERIT: không làm gì, giữ nguyên quyền từ vai trò
        }

        log.debug("[PERMISSION] Effective permissions for user '{}': {} permissions", 
                userId, effectivePermissions.size());

        return effectivePermissions;
    }

    /**
     * Lấy quyền kế thừa từ vai trò
     */
    @Override
    @Cacheable(
            value = "user_inherited_permissions",
            key = "#userId",
            cacheManager = "cacheManager"
    )
    public Set<String> getInheritedPermissions(String userId) {
        log.debug("[PERMISSION] Getting inherited permissions for user '{}'", userId);

        Set<String> inheritedPermissions = new HashSet<>();

        // Bước 1: Lấy tất cả vai trò gán cho người dùng
        List<UserRole> userRoles = userRoleRepository.findByUserId(userId);
        if (userRoles.isEmpty()) {
            log.debug("[PERMISSION] User '{}' has no roles assigned", userId);
            return inheritedPermissions;
        }

        // Lấy danh sách ID vai trò
        List<String> roleIds = userRoles.stream()
                .map(userRole -> userRole.getRole().getId())
                .collect(Collectors.toList());

        // Bước 2: Lấy tất cả quyền của các vai trò này
        List<RolePermission> rolePermissions = rolePermissionRepository.findByRoleIdIn(roleIds);

        for (RolePermission rolePerm : rolePermissions) {
            inheritedPermissions.add(rolePerm.getPermission().getCode());
        }

        log.debug("[PERMISSION] User '{}' inherited {} permissions from {} roles", 
                userId, inheritedPermissions.size(), roleIds.size());

        return inheritedPermissions;
    }

    /**
     * Lấy quyền bị ghi đè cá nhân
     */
    @Override
    public Map<String, String> getOverriddenPermissions(String userId) {
        log.debug("[PERMISSION] Getting overridden permissions for user '{}'", userId);

        Map<String, String> overriddenPerms = new HashMap<>();

        List<UserPermission> userPermissions = userPermissionRepository.findByUserId(userId);

        for (UserPermission userPerm : userPermissions) {
            String permCode = userPerm.getPermission().getCode();
            String overrideType = userPerm.getOverrideType().name();

            overriddenPerms.put(permCode, overrideType);
        }

        log.debug("[PERMISSION] User '{}' has {} overridden permissions", userId, overriddenPerms.size());

        return overriddenPerms;
    }

    /**
     * Làm mới cache quyền của người dùng
     */
    @Override
    @CacheEvict(
            value = {
                    "user_permissions",
                    "user_effective_permissions",
                    "user_inherited_permissions"
            },
            key = "#userId"
    )
    public void invalidateUserPermissionCache(String userId) {
        log.info("[PERMISSION] Invalidating cache for user '{}'", userId);
    }

    /**
     * Làm mới cache tất cả người dùng
     */
    @Override
    @CacheEvict(
            value = {
                    "user_permissions",
                    "user_effective_permissions",
                    "user_inherited_permissions"
            },
            allEntries = true
    )
    public void invalidateAllPermissionCaches() {
        log.info("[PERMISSION] Invalidating all permission caches");
    }
}
