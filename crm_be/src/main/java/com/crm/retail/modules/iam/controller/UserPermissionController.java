package com.crm.retail.modules.iam.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.iam.dto.request.AssignUserPermissionsRequest;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;
import com.crm.retail.modules.iam.service.UserPermissionService;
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
public class UserPermissionController {

    private final UserPermissionService userPermissionService;

    @PostMapping("/{userId}/permissions")
    @PreAuthorize("hasAuthority('USER_PERMISSION:ASSIGN')")
    public ApiSuccessResponse<Void> assignPermissions(
            @PathVariable String userId,
            @Valid @RequestBody AssignUserPermissionsRequest request) {
        userPermissionService.assignPermissions(userId, request);
        return ApiSuccessResponse.of(null, HttpStatus.OK, "Gán permission cho người dùng thành công");
    }

    @GetMapping("/{userId}/permissions")
    @PreAuthorize("hasAuthority('USER_PERMISSION:READ')")
    public ApiSuccessResponse<List<PermissionResponse>> getUserPermissions(@PathVariable String userId) {
        List<PermissionResponse> response = userPermissionService.getUserPermissions(userId);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Lấy danh sách permission của người dùng thành công");
    }
}
