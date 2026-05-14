package com.crm.retail.modules.iam.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Response chứa cấu trúc phân cấp quyền
 * Module → Resource → Action → Permission
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PermissionMatrixResponse {

    private String moduleId;
    private String moduleName;
    private String moduleCode;
    private String moduleDescription;
    private List<ResourceWithPermissions> resources;

    /**
     * Tài nguyên (Resource) với danh sách hành động (Action) và quyền
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ResourceWithPermissions {
        private String resourceId;
        private String resourceName;
        private String resourceCode;
        private String resourceDescription;
        private List<ActionWithPermission> actions;
    }

    /**
     * Hành động (Action) với quyền tương ứng
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ActionWithPermission {
        private String actionId;
        private String actionName;
        private String actionCode;
        private String permissionId;
        private String permissionCode; // Ví dụ: "order.view"
        private String permissionName;
        private String description;
    }
}
