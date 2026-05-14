package com.crm.retail.modules.iam.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * Response chứa toàn bộ thông tin quyền của người dùng
 * Bao gồm: quyền kế thừa + ghi đè + quyền có hiệu lực cuối cùng
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserPermissionsResponse {

    /** ID của người dùng */
    private String userId;

    /** Tên người dùng */
    private String userName;

    /** Danh sách quyền kế thừa từ vai trò */
    private List<PermissionInfo> inheritedPermissions;

    /** Danh sách quyền bị ghi đè cá nhân */
    private List<PermissionOverrideInfo> overriddenPermissions;

    /** Danh sách quyền có hiệu lực cuối cùng (sau áp dụng ghi đè) */
    private List<String> effectivePermissions;

    /** Tổng số quyền kế thừa */
    private Integer inheritedCount;

    /** Tổng số quyền ghi đè */
    private Integer overriddenCount;

    /** Tổng số quyền có hiệu lực */
    private Integer effectiveCount;

    /**
     * Thông tin quyền cơ bản
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PermissionInfo {
        private String permissionId;
        private String permissionCode;
        private String permissionName;
        private String resourceName;
        private String actionName;
        private List<String> sourceRoles; // Vai trò nào cấp quyền này
    }

    /**
     * Thông tin quyền bị ghi đè
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PermissionOverrideInfo {
        private String permissionId;
        private String permissionCode;
        private String permissionName;
        private String resourceName;
        private String actionName;
        private String overrideType; // ALLOW hoặc DENY
        private String reason;
        private String createdAt;
    }
}
