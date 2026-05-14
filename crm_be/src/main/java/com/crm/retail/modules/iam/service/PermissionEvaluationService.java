package com.crm.retail.modules.iam.service;

import java.util.Set;

/**
 * Dịch vụ đánh giá quyền của người dùng
 * Xác định người dùng có những quyền nào dựa trên:
 * 1. Ghi đè quyền cá nhân (UserPermission)
 * 2. Quyền kế thừa từ vai trò (RolePermission)
 * 
 * Được gọi cho mỗi request để kiểm tra xem người dùng có quyền hay không
 * Kết quả được cache để tối ưu hiệu suất
 */
public interface PermissionEvaluationService {

    /**
     * Kiểm tra người dùng có quyền cụ thể hay không
     *
     * @param userId ID của người dùng
     * @param permissionCode Mã quyền (ví dụ: "order.view")
     * @return true nếu người dùng có quyền, false nếu không
     */
    boolean hasPermission(String userId, String permissionCode);

    /**
     * Kiểm tra người dùng có quản lý quyền hay không
     *
     * @param userId ID của người dùng
     * @param resource Loại tài nguyên (ví dụ: "order")
     * @param action Hành động (ví dụ: "view", "create", "update", "delete")
     * @return true nếu người dùng có quyền, false nếu không
     */
    boolean hasPermission(String userId, String resource, String action);

    /**
     * Lấy tất cả quyền có hiệu lực của người dùng
     * Kết hợp quyền từ tất cả vai trò + ghi đè cá nhân
     *
     * @param userId ID của người dùng
     * @return Set các mã quyền (ví dụ: {"order.view", "order.create", "user.update"})
     */
    Set<String> getEffectivePermissions(String userId);

    /**
     * Lấy quyền kế thừa từ các vai trò của người dùng
     *
     * @param userId ID của người dùng
     * @return Set các mã quyền từ vai trò
     */
    Set<String> getInheritedPermissions(String userId);

    /**
     * Lấy quyền bị ghi đè cá nhân
     *
     * @param userId ID của người dùng
     * @return Map: mã quyền -> loại ghi đè (ALLOW/DENY)
     */
    java.util.Map<String, String> getOverriddenPermissions(String userId);

    /**
     * Làm mới cache quyền của người dùng
     * Gọi khi quyền thay đổi (tạo, sửa, xóa ghi đè)
     *
     * @param userId ID của người dùng
     */
    void invalidateUserPermissionCache(String userId);

    /**
     * Làm mới cache tất cả người dùng
     * Gọi khi cấu hình quyền toàn hệ thống thay đổi
     */
    void invalidateAllPermissionCaches();
}
