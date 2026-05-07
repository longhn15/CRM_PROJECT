package com.crm.retail.modules.auth.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.auth.dto.request.LoginRequest;
import com.crm.retail.modules.auth.dto.request.SignupRequest;
import com.crm.retail.modules.auth.dto.response.AuthMeResponse;
import com.crm.retail.modules.auth.dto.response.LoginResponse;
import com.crm.retail.modules.user.dto.response.UserResponse;
import com.crm.retail.modules.auth.dto.request.ForgotPasswordRequest;
import com.crm.retail.modules.auth.dto.request.ResetPasswordRequest;
import com.crm.retail.modules.auth.dto.request.VerifyOtpRequest;
import com.crm.retail.modules.auth.dto.request.SetupPasswordRequest;
import com.crm.retail.modules.auth.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/signup")
    public ResponseEntity<ApiSuccessResponse<UserResponse>> signup(
            @Valid @RequestBody SignupRequest request) {
        UserResponse response = authService.signup(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiSuccessResponse.of(response, HttpStatus.CREATED, 
                        "Đăng ký tài khoản thành công. Vui lòng chờ quản trị viên phê duyệt."));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiSuccessResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest) {
        LoginResponse response = authService.login(request, httpRequest);
        return ResponseEntity.ok(
                ApiSuccessResponse.of(response, HttpStatus.OK, "Login successful"));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiSuccessResponse<LoginResponse>> refreshToken(
            @Valid @RequestBody com.crm.retail.modules.auth.dto.request.RefreshTokenRequest request,
            HttpServletRequest httpRequest) {
        LoginResponse response = authService.refreshToken(request, httpRequest);
        return ResponseEntity.ok(
                ApiSuccessResponse.of(response, HttpStatus.OK, "Token refreshed successfully"));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiSuccessResponse<Void>> logout(
            @Valid @RequestBody com.crm.retail.modules.auth.dto.request.LogoutRequest request,
            HttpServletRequest httpRequest) {
        authService.logout(request, httpRequest);

        return ResponseEntity.ok(
                ApiSuccessResponse.of(null, HttpStatus.OK, "Logged out successfully"));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiSuccessResponse<Map<String, String>>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request,
            @RequestParam(value = "flow", required = false) String flowId) {
        String newFlowId = authService.initiateForgotPassword(request, flowId);
        return ResponseEntity.ok(
                ApiSuccessResponse.of(Map.of("flow", newFlowId), HttpStatus.OK, "Mã OTP đã được gửi tới email của bạn."));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<ApiSuccessResponse<Void>> verifyOtp(
            @Valid @RequestBody VerifyOtpRequest request,
            @RequestParam("flow") String flowId) {
        authService.verifyOtp(flowId, request);
        return ResponseEntity.ok(
                ApiSuccessResponse.of(null, HttpStatus.OK, "Xác thực mã OTP thành công."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiSuccessResponse<Void>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request,
            @RequestParam("flow") String flowId) {
        authService.resetPassword(flowId, request);
        return ResponseEntity.ok(
                ApiSuccessResponse.of(null, HttpStatus.OK, "Thay đổi mật khẩu thành công. Vui lòng đăng nhập lại."));
    }

    @PostMapping("/setup-password")
    public ResponseEntity<ApiSuccessResponse<Void>> setupPassword(
            @Valid @RequestBody SetupPasswordRequest request,
            @RequestParam("token") String token) {
        authService.setupPassword(token, request);
        return ResponseEntity.ok(
                ApiSuccessResponse.of(null, HttpStatus.OK, "Thiết lập mật khẩu thành công. Vui lòng đăng nhập."));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiSuccessResponse<AuthMeResponse>> getMe() {
        AuthMeResponse response = authService.getMe();
        return ResponseEntity.ok(
                ApiSuccessResponse.of(response, HttpStatus.OK, "Retrieve current user successfully"));
    }
}


