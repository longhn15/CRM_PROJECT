package com.crm.retail.modules.iam.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.iam.dto.request.AssignRolesRequest;
import com.crm.retail.modules.iam.dto.response.RoleResponse;
import com.crm.retail.modules.iam.service.UserRoleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;


import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserRoleController {

    private final UserRoleService userRoleService;

    @PostMapping("/{userId}/roles")
    @PreAuthorize("hasAuthority('USER_ROLE:ASSIGN')")
    public ApiSuccessResponse<Void> assignRoles(
            @PathVariable String userId,
            @Valid @RequestBody AssignRolesRequest request) {
        userRoleService.assignRoles(userId, request);
        return ApiSuccessResponse.of(null, HttpStatus.OK, "Gán role cho người dùng thành công");
    }

    @GetMapping("/{userId}/roles")
    @PreAuthorize("hasAuthority('USER_ROLE:READ')")
    public ApiSuccessResponse<List<RoleResponse>> getUserRoles(@PathVariable String userId) {
        List<RoleResponse> response = userRoleService.getUserRoles(userId);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Lấy danh sách role của người dùng thành công");
    }
}
