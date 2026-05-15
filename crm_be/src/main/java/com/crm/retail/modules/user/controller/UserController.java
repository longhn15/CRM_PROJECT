package com.crm.retail.modules.user.controller;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.user.dto.request.AdminCreateUserRequest;
import com.crm.retail.modules.user.dto.request.UpdateUserRequest;
import com.crm.retail.modules.user.dto.request.UserSearchRequest;
import com.crm.retail.modules.user.dto.response.UserResponse;
import com.crm.retail.modules.user.dto.response.UserStatisticsResponse;
import com.crm.retail.modules.user.service.UserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/statistics")
    @PreAuthorize("hasAuthority('USER:READ')")
    public ResponseEntity<ApiSuccessResponse<UserStatisticsResponse>> getStatistics() {
        return ResponseEntity.ok(ApiSuccessResponse.of(userService.getStatistics()));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('USER:READ')")
    public ResponseEntity<ApiSuccessResponse<Page<UserResponse>>> getUsers(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "7") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(ApiSuccessResponse.of(userService.searchUsers(page, size, keyword, status)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('USER:READ')")
    public ApiSuccessResponse<UserResponse> getUserById(@PathVariable String id) {
        return ApiSuccessResponse.of(userService.getUserById(id));
    }

    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasAuthority('USER:APPROVE')")
    public ResponseEntity<ApiSuccessResponse<Void>> approveUser(@PathVariable String id) {
        userService.approveUser(id);
        return ResponseEntity.ok(ApiSuccessResponse.of(null, HttpStatus.OK, "Tài khoản đã được phê duyệt thành công"));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('USER:CREATE')")
    public ResponseEntity<ApiSuccessResponse<UserResponse>> createStaffAccount(
            @Valid @RequestBody AdminCreateUserRequest request) {
        UserResponse response = userService.createStaffAccount(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiSuccessResponse.of(response, HttpStatus.CREATED,
                        "Tạo tài khoản nhân viên thành công. Email kích hoạt đã được gửi."));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('USER:UPDATE')")
    public ResponseEntity<ApiSuccessResponse<UserResponse>> updateUser(
            @PathVariable String id,
            @Valid @RequestBody UpdateUserRequest request) {
        UserResponse response = userService.updateUser(id, request);
        return ResponseEntity.ok(ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật thông tin người dùng thành công"));
    }

    @PostMapping("/{userId}/resend-setup-email")
    @PreAuthorize("hasAuthority('USER:UPDATE')")
    public ResponseEntity<ApiSuccessResponse<Void>> resendSetupEmail(@PathVariable String userId) {
        userService.resendSetupEmail(userId);
        return ResponseEntity.ok(
                ApiSuccessResponse.of(null, HttpStatus.OK, "Email đã được gửi lại."));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('USER:READ')")
    public ApiSuccessResponse<Page<UserResponse>> searchUsers(UserSearchRequest request) {
        return ApiSuccessResponse.of(userService.searchUsers(request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('USER:DELETE')")
    public ResponseEntity<ApiSuccessResponse<Void>> deleteUser(@PathVariable String id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(ApiSuccessResponse.of(null, HttpStatus.OK, "Xóa mềm người dùng thành công"));
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('USER:UPDATE')")
    public ResponseEntity<ApiSuccessResponse<UserResponse>> restoreUser(@PathVariable String id) {
        UserResponse response = userService.restoreUser(id);
        return ResponseEntity.ok(ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục người dùng thành công"));
    }
}
