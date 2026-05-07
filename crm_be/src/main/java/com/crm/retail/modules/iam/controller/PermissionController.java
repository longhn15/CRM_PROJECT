package com.crm.retail.modules.iam.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.iam.dto.request.CreatePermissionRequest;
import com.crm.retail.modules.iam.dto.request.UpdatePermissionRequest;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;
import com.crm.retail.modules.iam.service.PermissionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;


import java.util.List;

@RestController
@RequestMapping("/api/v1/permissions")
@RequiredArgsConstructor
public class PermissionController {

    private final PermissionService permissionService;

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
    public ApiSuccessResponse<List<PermissionResponse>> getAllPermissions() {
        return ApiSuccessResponse.of(permissionService.getAllPermissions());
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
}
