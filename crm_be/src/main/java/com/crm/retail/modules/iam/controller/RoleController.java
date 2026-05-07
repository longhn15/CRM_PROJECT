package com.crm.retail.modules.iam.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.iam.dto.request.AssignPermissionsRequest;
import com.crm.retail.modules.iam.dto.request.CreateRoleRequest;
import com.crm.retail.modules.iam.dto.request.RoleSearchRequest;
import com.crm.retail.modules.iam.dto.request.UpdateRoleRequest;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;
import com.crm.retail.modules.iam.dto.response.RoleResponse;
import com.crm.retail.modules.iam.service.RolePermissionService;
import com.crm.retail.modules.iam.service.RoleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;


import java.util.List;

@RestController
@RequestMapping("/api/v1/roles")
@RequiredArgsConstructor
public class RoleController {

    private final RoleService roleService;
    private final RolePermissionService rolePermissionService;

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE:CREATE')")
    public ApiSuccessResponse<RoleResponse> createRole(@Valid @RequestBody CreateRoleRequest request) {
        RoleResponse response = roleService.createRole(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo role thành công");
    }

    @GetMapping
    @PreAuthorize("hasAuthority('ROLE:READ')")
    public ApiSuccessResponse<List<RoleResponse>> getAllRoles() {
        return ApiSuccessResponse.of(roleService.getAllRoles());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE:READ')")
    public ApiSuccessResponse<RoleResponse> getRoleById(@PathVariable String id) {
        return ApiSuccessResponse.of(roleService.getRoleById(id));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('ROLE:READ')")
    public ApiSuccessResponse<Page<RoleResponse>> searchRoles(RoleSearchRequest request) {
        return ApiSuccessResponse.of(roleService.searchRoles(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE:UPDATE')")
    public ApiSuccessResponse<RoleResponse> updateRole(@PathVariable String id,
            @Valid @RequestBody UpdateRoleRequest request) {
        RoleResponse response = roleService.updateRole(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật role thành công");
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('ROLE:DELETE')")
    public ApiSuccessResponse<Void> deleteRole(@PathVariable String id) {
        roleService.deleteRole(id);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Xóa role thành công");
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('ROLE:RESTORE')")
    public ApiSuccessResponse<RoleResponse> restoreRole(@PathVariable String id) {
        RoleResponse response = roleService.restoreRole(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục role thành công");
    }

    @PostMapping("/{id}/permissions")
    @PreAuthorize("hasAuthority('ROLE:ASSIGN')")
    public ApiSuccessResponse<Void> assignPermissions(
            @PathVariable String id,
            @Valid @RequestBody AssignPermissionsRequest request) {
        rolePermissionService.assignPermissions(id, request);
        return ApiSuccessResponse.of(null, HttpStatus.OK, "Gán permission cho role thành công");
    }

    @GetMapping("/{id}/permissions")
    @PreAuthorize("hasAuthority('ROLE_READ')")
    public ApiSuccessResponse<List<PermissionResponse>> getRolePermissions(@PathVariable String id) {
        return ApiSuccessResponse.of(rolePermissionService.getRolePermissions(id));
    }
}
