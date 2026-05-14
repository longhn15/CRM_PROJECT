package com.crm.retail.modules.iam.controller;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.iam.dto.request.CreatePermissionRequest;
import com.crm.retail.modules.iam.dto.request.UpdatePermissionRequest;
import com.crm.retail.modules.iam.dto.response.PermissionMatrixResponse;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;
import com.crm.retail.modules.iam.service.PermissionEvaluationService;
import com.crm.retail.modules.iam.service.PermissionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/permissions")
@RequiredArgsConstructor
public class PermissionController {

    private final PermissionService permissionService;
    private final PermissionEvaluationService permissionEvaluationService;

    @PostMapping
    @PreAuthorize("hasAuthority('PERMISSION:CREATE')")
    public ApiSuccessResponse<PermissionResponse> createPermission(@Valid @RequestBody CreatePermissionRequest request) {
        PermissionResponse response = permissionService.createPermission(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo permission thành công");
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('PERMISSION:UPDATE')")
    public ApiSuccessResponse<PermissionResponse> updatePermission(@PathVariable String id, @Valid @RequestBody UpdatePermissionRequest request) {
        PermissionResponse response = permissionService.updatePermission(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật permission thành công");
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('PERMISSION:READ:all')")
    public ApiSuccessResponse<PermissionResponse> getPermissionById(@PathVariable String id) {
        return ApiSuccessResponse.of(permissionService.getPermissionById(id));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('PERMISSION:READ')")
    public ApiSuccessResponse<Page<PermissionResponse>> getAllPermissions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search) {
        Pageable pageable = PageRequest.of(page, size);
        Page<PermissionResponse> response = permissionService.getAllPermissions(pageable, search);
        return ApiSuccessResponse.of(response);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('PERMISSION:DELETE')")
    public ApiSuccessResponse<Void> deletePermission(@PathVariable String id) {
        permissionService.softDeletePermission(id);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Xóa permission thành công");
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('PERMISSION:RESTORE')")
    public ApiSuccessResponse<PermissionResponse> restorePermission(@PathVariable String id) {
        PermissionResponse response = permissionService.restorePermission(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục permission thành công");
    }

    /**
     * Lấy cấu trúc phân cấp quyền (Module → Resource → Action → Permission)
     * Dùng cho frontend để vẽ cây quyền
     *
     * @return Cấu trúc phân cấp với tất cả quyền
     */
    @GetMapping("/matrix")
    @PreAuthorize("hasAuthority('PERMISSION:READ')")
    public ApiSuccessResponse<List<PermissionMatrixResponse>> getPermissionMatrix() {
        List<PermissionMatrixResponse> matrix = permissionService.getPermissionMatrix();
        return ApiSuccessResponse.of(matrix);
    }

    /**
     * Lấy quyền có hiệu lực của người dùng
     * Kết hợp quyền từ vai trò + ghi đè cá nhân
     *
     * @param userId ID người dùng
     * @return Danh sách quyền có hiệu lực
     */
    @GetMapping("/users/{userId}/effective")
    @PreAuthorize("hasAuthority('PERMISSION:READ')")
    public ApiSuccessResponse<java.util.Set<String>> getEffectivePermissions(@PathVariable String userId) {
        java.util.Set<String> effectivePermissions = permissionEvaluationService.getEffectivePermissions(userId);
        return ApiSuccessResponse.of(effectivePermissions);
    }

    /**
     * Kiểm tra người dùng có quyền cụ thể hay không
     * Endpoint debug/utility - admin only
     *
     * @param userId ID người dùng
     * @param permissionCode Mã quyền (ví dụ: "order.view")
     * @return true/false
     */
    @GetMapping("/check/{userId}")
    @PreAuthorize("hasAuthority('PERMISSION:READ')")
    public ApiSuccessResponse<java.util.Map<String, Object>> checkPermission(
            @PathVariable String userId,
            @RequestParam String permissionCode) {
        boolean hasPermission = permissionEvaluationService.hasPermission(userId, permissionCode);

        return ApiSuccessResponse.of(
                java.util.Map.of(
                        "userId", userId,
                        "permissionCode", permissionCode,
                        "hasPermission", hasPermission
                )
        );
    }
}

