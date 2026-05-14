package com.crm.retail.modules.iam.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.iam.dto.request.AssignUserPermissionsRequest;
import com.crm.retail.modules.iam.dto.response.UserPermissionsResponse;
import com.crm.retail.modules.iam.service.UserPermissionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;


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
    // TODO: Restore @PreAuthorize after granting USER_PERMISSION:READ to appropriate roles
    // @PreAuthorize("hasAuthority('USER_PERMISSION:READ')")
    public ApiSuccessResponse<UserPermissionsResponse> getUserPermissions(@PathVariable String userId) {
        UserPermissionsResponse response = userPermissionService.getUserPermissionOverview(userId);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Lấy thông tin quyền hiệu lực của người dùng thành công");
    }
}
