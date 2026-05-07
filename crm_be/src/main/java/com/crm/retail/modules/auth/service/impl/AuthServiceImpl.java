package com.crm.retail.modules.auth.service.impl;

import com.crm.retail.modules.auth.constant.ClientType;
import com.crm.retail.modules.user.constant.UserStatus;
import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.RequestUtils;
import com.crm.retail.common.service.RedisService;
import com.crm.retail.modules.auth.dto.request.LoginRequest;
import com.crm.retail.modules.auth.dto.request.LogoutRequest;
import com.crm.retail.modules.auth.dto.request.RefreshTokenRequest;
import com.crm.retail.modules.auth.dto.response.AuthMeResponse;
import com.crm.retail.modules.auth.dto.response.LoginResponse;
import com.crm.retail.modules.auth.entity.AuthSession;
import com.crm.retail.modules.auth.repository.AuthSessionRepository;
import com.crm.retail.modules.auth.service.AuthService;
import com.crm.retail.modules.auth.service.AuthSessionService;
import com.crm.retail.modules.auth.service.RevokedTokenService;
import com.crm.retail.modules.user.entity.User;
import com.crm.retail.modules.user.repository.UserRepository;
import com.crm.retail.security.jwt.JwtProvider;
import com.crm.retail.security.jwt.JwtProperties;
import com.crm.retail.common.service.EmailService;
import com.crm.retail.modules.auth.dto.internal.ForgotPasswordState;
import com.crm.retail.modules.auth.dto.request.*;
import com.crm.retail.modules.user.dto.response.UserResponse;
import com.crm.retail.modules.user.mapper.UserMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.time.LocalDateTime;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import com.crm.retail.security.userdetail.CustomUserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final int LOCK_DURATION_MINUTES = 3;

    private static final String SESSION_ACTIVE_KEY = "session:active:%s";

    @org.springframework.beans.factory.annotation.Value("${app.jwt.session-ttl-minutes:30}")
    private long sessionTtlMinutes;

    private static final String LOGIN_FAIL_KEY = "auth:login:fail:%s:%s";
    private static final String LOGIN_LOCK_KEY = "auth:login:lock:%s:%s";
    private static final String FORGOT_PASSWORD_KEY = "auth:forgot_password:%s";
    private static final String SETUP_PASSWORD_KEY = "auth:setup_password:%s";
    private static final String USER_SETUP_TOKEN_KEY = "auth:setup_password_user:%s";
    private static final long OTP_EXPIRATION = 300L; // 5 mins
    private static final long RESET_PASSWORD_EXPIRATION = 600L; // 10 mins

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final AuthSessionRepository authSessionRepository;
    private final JwtProvider jwtProvider;
    private final JwtProperties jwtProperties;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final AuthSessionService authSessionService;
    private final RevokedTokenService revokedTokenService;
    private final EmailService emailService;
    private final ObjectMapper objectMapper;
    private final RedisService redisService;

    @Override
    @Transactional
    public UserResponse signup(SignupRequest request) {
        // 0. Kiểm tra xác nhận mật khẩu
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new AppException(ErrorCode.PASSWORD_NOT_MATCH);
        }

        // 1. Kiểm tra username đã tồn tại chưa
        userRepository.findByUsername(request.getUsername()).ifPresent(user -> {
            if (user.getStatus() == UserStatus.PENDING_VERIFICATION) {
                throw new AppException(ErrorCode.ACCOUNT_PENDING_APPROVAL);
            }
            throw new AppException(ErrorCode.USER_NAME_DUPLICATED);
        });

        // 2. Kiểm tra email đã tồn tại chưa
        userRepository.findByEmail(request.getEmail()).ifPresent(user -> {
            if (user.getStatus() == UserStatus.PENDING_VERIFICATION) {
                throw new AppException(ErrorCode.ACCOUNT_PENDING_APPROVAL);
            }
            throw new AppException(ErrorCode.USER_EMAIL_DUPLICATED);
        });

        // 3. Mapping DTO sang Entity
        User user = userMapper.toEntity(request);

        // 4. Mã hóa mật khẩu và thiết lập thông tin mặc định
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setStatus(UserStatus.PENDING_VERIFICATION);
        user.setTokenVersion(0);
        user.setFailedLoginCount(0);
        user.setCreatedAt(LocalDateTime.now(ZoneOffset.UTC));

        // 5. Lưu vào database
        user = userRepository.save(user);

        // 6. Trả về response DTO
        return userMapper.toResponse(user);
    }

    @Override
    @Transactional
    public LoginResponse login(LoginRequest request, HttpServletRequest httpRequest) {
        String username = request.getUsername();
        String ipAddress = RequestUtils.extractIpAddress(httpRequest);
        String deviceId = httpRequest.getHeader("X-Device-Id");
        String identifier = (deviceId != null && !deviceId.isBlank()) ? deviceId : ipAddress;

        // Step 1 — Check Redis lock
        checkRedisLock(username, identifier);

        // Step 2 — Find user by username
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new AppException(ErrorCode.INVALID_CREDENTIALS));
        
        // Step 3 — Check user status (manual lock/disabled/deleted)
        checkUserStatus(user);

        // Step 4 — Check legacy DB lock (optional, for backward compatibility)
        checkLegacyLock(user);

        // Step 5 — Authenticate password via Spring Security
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(username, request.getPassword()));
        } catch (BadCredentialsException ex) {
            // Step 6 — Wrong password: Increment Redis counter
            handleWrongPassword(username, identifier);
        } catch (LockedException ex) {
            throw new AppException(ErrorCode.ACCOUNT_LOCKED);
        } catch (DisabledException ex) {
            throw new AppException(ErrorCode.ACCOUNT_DISABLED);
        }

        // Step 7 — Password correct: Clear Redis counter and update user
        clearRedisLock(username, identifier);

        user.setFailedLoginCount(0);
        user.setLockedUntil(null);
        user.setLastLoginAt(LocalDateTime.now(ZoneOffset.UTC));
        if (user.getStatus() == UserStatus.LOCKED) {
            user.setStatus(UserStatus.ACTIVE);
        }
        userRepository.save(user);

        String refreshJti = UUID.randomUUID().toString();
        String refreshToken = jwtProvider.generateRefreshToken();
        String refreshTokenHash = hashRefreshToken(refreshToken);
        String tokenFamily = UUID.randomUUID().toString();

        String accessToken = jwtProvider.generateAccessToken(
                user.getUsername(), user.getId(), user.getTokenVersion(), tokenFamily);

        AuthSession session = AuthSession.builder()
                .user(user)
                .refreshJti(refreshJti)
                .refreshTokenHash(refreshTokenHash)
                .tokenFamily(tokenFamily)
                .parentRefreshJti(null)
                .clientType(detectClientType(httpRequest))
                .ipAddress(ipAddress)
                .userAgent(httpRequest.getHeader("User-Agent"))
                .deviceId(deviceId)
                .issuedAt(LocalDateTime.now(ZoneOffset.UTC))
                .expiresAt(LocalDateTime.now(ZoneOffset.UTC).plusSeconds(jwtProvider.getRefreshExpirationMs() / 1000))
                .createdBy(user)
                .build();
        authSessionRepository.save(session);

        // Redis cache cho ActiveSessionFilter
        String sessionValue = user.getId() + ":" + detectClientType(httpRequest).name();
        redisService.setEx(String.format(SESSION_ACTIVE_KEY, tokenFamily), sessionValue, sessionTtlMinutes, TimeUnit.MINUTES);

        long expiresInSeconds = jwtProvider.getAccessExpirationMs() / 1000;

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(expiresInSeconds)
                .tokenType("Bearer")
                .build();
    }

    @Override
    @Transactional
    public LoginResponse refreshToken(RefreshTokenRequest request, HttpServletRequest httpRequest) {
        String rawRefreshToken = request.getRefreshToken();
        String hashedToken = hashRefreshToken(rawRefreshToken);

        // 1. Lookup session by hashed token
        AuthSession session = authSessionRepository.findByRefreshTokenHash(hashedToken)
                .orElseThrow(() -> new AppException(ErrorCode.INVALID_TOKEN));

        // 2. Detect token reuse
        if (session.getRevokedAt() != null) {
            log.warn("Token reuse detected for family: {}. Revoking all sessions in family.", session.getTokenFamily());
            redisService.delete(String.format(SESSION_ACTIVE_KEY, session.getTokenFamily()));
            authSessionService.revokeFamily(session.getTokenFamily());
            throw new AppException(ErrorCode.TOKEN_REUSE_DETECTED);
        }

        // 3. Validate session
        if (session.getExpiresAt().isBefore(LocalDateTime.now(ZoneOffset.UTC))) {
            throw new AppException(ErrorCode.SESSION_EXPIRED);
        }

        // 4. Validate user
        User user = session.getUser();
        checkUserActive(user);

        // 5. Optional: Validate access token version if client provided it
        if (request.getAccessToken() != null) {
            try {
                Integer versionInToken = jwtProvider.extractVersion(request.getAccessToken());
                if (!user.getTokenVersion().equals(versionInToken)) {
                    throw new AppException(ErrorCode.TOKEN_VERSION_MISMATCH);
                }
            } catch (Exception e) {
                // Token might be malformed or truly expired, we continue if version check isn't
                // strictly possible
                log.debug("Skipping version check: {}", e.getMessage());
            }
        }

        // 6. Rotate tokens
        // Revoke old session
        session.setRevokedAt(LocalDateTime.now(ZoneOffset.UTC));
        authSessionRepository.save(session);

        // Create new refresh token (UUID)
        String newRefreshToken = jwtProvider.generateRefreshToken();
        String newRefreshTokenHash = hashRefreshToken(newRefreshToken);
        String newRefreshJti = UUID.randomUUID().toString();

        AuthSession newSession = AuthSession.builder()
                .user(user)
                .refreshJti(newRefreshJti)
                .refreshTokenHash(newRefreshTokenHash)
                .tokenFamily(session.getTokenFamily())
                .parentRefreshJti(session.getRefreshJti())
                .clientType(detectClientType(httpRequest))
                .ipAddress(RequestUtils.extractIpAddress(httpRequest))
                .userAgent(httpRequest.getHeader("User-Agent"))
                .deviceId(httpRequest.getHeader("X-Device-Id"))
                .issuedAt(LocalDateTime.now(ZoneOffset.UTC))
                .expiresAt(LocalDateTime.now(ZoneOffset.UTC).plusSeconds(jwtProvider.getRefreshExpirationMs() / 1000))
                .createdBy(user)
                .build();
        authSessionRepository.save(newSession);

        // Reset TTL cho ActiveSessionFilter
        redisService.expire(String.format(SESSION_ACTIVE_KEY, session.getTokenFamily()), sessionTtlMinutes, TimeUnit.MINUTES);

        // Generate new access token (JWT)
        String accessToken = jwtProvider.generateAccessToken(
                user.getUsername(), user.getId(), user.getTokenVersion(), session.getTokenFamily());

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(newRefreshToken)
                .expiresIn(jwtProvider.getAccessExpirationMs() / 1000)
                .tokenType("Bearer")
                .build();
    }

    @Override
    @Transactional
    public void logout(LogoutRequest request, HttpServletRequest httpRequest) {
        // 1. Extract Access Token from Header
        String authHeader = httpRequest.getHeader("Authorization");
        String accessToken = (authHeader != null && authHeader.startsWith("Bearer "))
                ? authHeader.substring(7)
                : null;

        if (accessToken == null) {
            log.warn("Logout called without access token");
            return;
        }

        // 2. Extract JTI and expiry from Access Token
        String jti = jwtProvider.extractJti(accessToken);
        java.util.Date expiryDate = jwtProvider.extractExpirationDate(accessToken);

        LocalDateTime expiresAt = expiryDate.toInstant()
                .atZone(ZoneOffset.UTC)
                .toLocalDateTime();

        // 3. Blacklist Access Token (Encapsulated in Service)
        User user = userRepository.findByUsername(jwtProvider.extractUsername(accessToken))
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        revokedTokenService.revokeAccessToken(jti, expiresAt, user);

        // 4. Revoke Refresh Token Session
        String rawRefreshToken = request.getRefreshToken();
        String hashedToken = hashRefreshToken(rawRefreshToken);

        authSessionRepository.findByRefreshTokenHash(hashedToken).ifPresent(session -> {
            if (session.getRevokedAt() == null) {
                redisService.delete(String.format(SESSION_ACTIVE_KEY, session.getTokenFamily()));
                session.setRevokedAt(LocalDateTime.now(ZoneOffset.UTC));
                authSessionRepository.save(session);
                log.info("Refresh token session revoked: family={}", session.getTokenFamily());
            }
        });
    }

    @Override
    public String initiateForgotPassword(ForgotPasswordRequest request, String flowId) {
        // 1. Kiểm tra User tồn tại
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        // 2. Kiểm tra xem tài khoản đã được kích hoạt chưa
        if (user.getStatus() == UserStatus.PENDING_VERIFICATION) {
            throw new AppException(ErrorCode.EMAIL_NOT_VERIFIED);
        }

        // 3. Xử lý Flow ID
        String currentFlowId = flowId;
        if (currentFlowId == null || currentFlowId.isBlank()) {
            currentFlowId = UUID.randomUUID().toString();
        } else {
            ForgotPasswordState existingState = getForgotPasswordState(currentFlowId);
            if (existingState == null || !existingState.getEmail().equals(request.getEmail())) {
                // Tạo flowId mới nếu không tìm thấy state cũ hoặc email không khớp (tránh xung
                // đột)
                currentFlowId = UUID.randomUUID().toString();
            }
        }

        // 4. Tạo OTP 6 số
        String otp = String.format("%06d", new Random().nextInt(1000000));

        // 5. Lưu/Cập nhật Redis
        ForgotPasswordState state = ForgotPasswordState.builder()
                .email(request.getEmail())
                .otp(otp)
                .verified(false)
                .build();

        saveForgotPasswordState(currentFlowId, state, OTP_EXPIRATION);

        // 6. Gửi Email OTP
        emailService.sendOtpEmail(request.getEmail(), otp);
        return currentFlowId;
    }

    @Override
    public void verifyOtp(String flowId, VerifyOtpRequest request) {
        if (flowId == null || flowId.isBlank()) {
            throw new AppException(ErrorCode.MISSING_FLOW_ID);
        }

        ForgotPasswordState state = getForgotPasswordState(flowId);
        if (state == null) {
            throw new AppException(ErrorCode.OTP_EXPIRED);
        }

        // Kiểm tra OTP
        if (!request.getOtp().equals(state.getOtp())) {
            throw new AppException(ErrorCode.INVALID_OTP);
        }

        // Nâng cấp trạng thái
        state.setVerified(true);
        state.setOtp(null);

        saveForgotPasswordState(flowId, state, RESET_PASSWORD_EXPIRATION);
    }

    @Override
    @Transactional
    public void resetPassword(String flowId, ResetPasswordRequest request) {
        if (flowId == null || flowId.isBlank()) {
            throw new AppException(ErrorCode.MISSING_FLOW_ID);
        }

        ForgotPasswordState state = getForgotPasswordState(flowId);
        if (state == null) {
            throw new AppException(ErrorCode.RESET_SESSION_EXPIRED);
        }

        if (!state.isVerified()) {
            throw new AppException(ErrorCode.OTP_NOT_VERIFIED);
        }

        // Kiểm tra mật khẩu khớp
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new AppException(ErrorCode.PASSWORD_NOT_MATCH);
        }

        // Cập nhật Database
        User user = userRepository.findByEmail(state.getEmail())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        user.setTokenVersion((user.getTokenVersion() != null ? user.getTokenVersion() : 0) + 1);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        
        userRepository.save(user);

        // Xóa Key Redis
        redisService.delete(String.format(FORGOT_PASSWORD_KEY, flowId));
        log.info("Password reset successfully for user: {}", state.getEmail());
    }

    @Override
    @Transactional
    public void setupPassword(String token, SetupPasswordRequest request) {
        // 1. Validate JWT integrity and expiration
        if (!jwtProvider.validateToken(token)) {
            throw new AppException(ErrorCode.SETUP_TOKEN_INVALID);
        }

        // 2. Check existence in Redis (for revocation/one-time use)
        String redisKey = SETUP_PASSWORD_KEY.formatted(token);
        String userIdFromRedis = (String) redisService.get(redisKey);

        if (userIdFromRedis == null) {
            throw new AppException(ErrorCode.SETUP_TOKEN_INVALID);
        }

        // 3. Extract and verify data from token
        String userIdFromToken = jwtProvider.extractUserId(token);
        Integer versionFromToken = jwtProvider.extractVersion(token);

        if (!userIdFromRedis.equals(userIdFromToken)) {
            throw new AppException(ErrorCode.SETUP_TOKEN_INVALID);
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new AppException(ErrorCode.PASSWORD_NOT_MATCH);
        }

        User user = userRepository.findById(userIdFromToken)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        // 4. Verify token version (prevent old tokens after resend)
        if (user.getTokenVersion() != null && !user.getTokenVersion().equals(versionFromToken)) {
            throw new AppException(ErrorCode.SETUP_TOKEN_INVALID);
        }

        if (user.getStatus() != UserStatus.PENDING_VERIFICATION) {
            throw new AppException(ErrorCode.USER_ALREADY_VERIFIED);
        }

        // Cập nhật mật khẩu và kích hoạt tài khoản
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setStatus(UserStatus.ACTIVE);
        user.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        user.setVerifiedAt(LocalDateTime.now(ZoneOffset.UTC));
        user.setTokenVersion((user.getTokenVersion() != null ? user.getTokenVersion() : 0) + 1);

        userRepository.save(user);

        // Xóa token khỏi Redis sau khi dùng thành công
        deleteSetupToken(token);

        log.info("Password set up successfully for user: {}", user.getUsername());
    }

    @Override
    public String generateSetupToken(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        // Xóa token cũ nếu tồn tại
        String userKey = USER_SETUP_TOKEN_KEY.formatted(userId);
        String oldToken = (String) redisService.get(userKey);
        if (oldToken != null) {
            redisService.delete(SETUP_PASSWORD_KEY.formatted(oldToken));
        }

        // Dùng JwtProvider để sinh token
        String newToken = jwtProvider.generateSetupToken(
                user.getUsername(),
                user.getId(),
                user.getTokenVersion());

        String tokenKey = SETUP_PASSWORD_KEY.formatted(newToken);

        redisService.setEx(tokenKey, userId, jwtProperties.getSetupExpiration(), TimeUnit.MILLISECONDS);
        redisService.setEx(userKey, newToken, jwtProperties.getSetupExpiration(), TimeUnit.MILLISECONDS);

        return newToken;
    }

    @Override
    public void deleteSetupToken(String token) {
        String tokenKey = SETUP_PASSWORD_KEY.formatted(token);
        String userId = (String) redisService.get(tokenKey);
        if (userId != null) {
            redisService.delete(USER_SETUP_TOKEN_KEY.formatted(userId));
        }
        redisService.delete(tokenKey);
    }

    // ─── Private helpers ──────────────────────────────────────────────

    /**
     * Detect client type from request headers.
     * Priority: X-Client-Type header > User-Agent parsing > WEB fallback.
     */
    private ClientType detectClientType(HttpServletRequest request) {
        String explicit = request.getHeader("X-Client-Type");
        if (explicit != null) {
            try {
                return ClientType.valueOf(explicit.toUpperCase());
            } catch (IllegalArgumentException ignored) {
                // Invalid header value, fall through to User-Agent detection
            }
        }

        String ua = Optional.ofNullable(request.getHeader("User-Agent"))
                .orElse("").toLowerCase();

        if (ua.contains("cfnetwork") || ua.contains("darwin"))
            return ClientType.IOS;
        if (ua.contains("okhttp") || ua.contains("dalvik"))
            return ClientType.ANDROID;
        if (ua.contains("electron"))
            return ClientType.DESKTOP;
        return ClientType.WEB;
    }

    /**
     * Check user status before authentication.
     * Throws specific error codes per status.
     */

    private void checkUserStatus(User user) {
        if (user.getDeletedAt() != null) {
            throw new AppException(ErrorCode.ACCOUNT_DELETED);
        }
        switch (user.getStatus()) {
            case DISABLED -> throw new AppException(ErrorCode.ACCOUNT_DISABLED);
            case PENDING_VERIFICATION -> throw new AppException(ErrorCode.EMAIL_NOT_VERIFIED);
            case ACTIVE, LOCKED, DELETED -> {
                // Proceed to locked_until check
            }
        }
    }

    /**
     * More granular check for active status.
     */
    private void checkUserActive(User user) {
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AppException(ErrorCode.USER_NOT_ACTIVE);
        }
        checkLegacyLock(user);
    }

    /**
     * Check Redis lock for this identifier.
     */

    private void checkRedisLock(String username, String identifier) {
        String lockKey = String.format(LOGIN_LOCK_KEY, username, identifier);

        Long ttl = redisService.getExpire(lockKey, java.util.concurrent.TimeUnit.MINUTES);
        if (ttl != null && ttl > 0) {
            throw new AppException(ErrorCode.ACCOUNT_LOCKED,
                    String.format("Tài khoản đang bị khóa trên thiết bị này. Vui lòng thử lại sau %d phút.", ttl + 1));
        }
    }

    /**
     * Check legacy DB-based lock for compatibility.
     */
    private void checkLegacyLock(User user) {
        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(LocalDateTime.now(ZoneOffset.UTC))) {
            throw new AppException(ErrorCode.ACCOUNT_LOCKED,
                    "Tài khoản đang bị khóa. Vui lòng thử lại sau " + user.getLockedUntil());
        }
    }

    /**
     * Handle wrong password using Redis counter.
     */
    private void handleWrongPassword(String username, String identifier) {
        String failCountKey = String.format(LOGIN_FAIL_KEY, username, identifier);
        String lockKey = String.format(LOGIN_LOCK_KEY, username, identifier);

        Long attempts = redisService.increment(failCountKey);
        if (attempts == 1) {
            redisService.expire(failCountKey, 10, java.util.concurrent.TimeUnit.MINUTES);
        }

        log.info("Handling wrong password for user: {} ({}). New count: {}", username, identifier, attempts);

        if (attempts >= MAX_FAILED_ATTEMPTS) {
            log.warn("User {} reached max failed attempts on {}. Locking.", username, identifier);
            redisService.setEx(lockKey, "locked", LOCK_DURATION_MINUTES, java.util.concurrent.TimeUnit.MINUTES);
            redisService.delete(failCountKey);
            throw new AppException(ErrorCode.ACCOUNT_LOCKED,
                    "Tài khoản đã bị khóa trên thiết bị này do nhập sai quá nhiều lần. Vui lòng thử lại sau "
                            + LOCK_DURATION_MINUTES + " phút.");
        }

        long remaining = MAX_FAILED_ATTEMPTS - attempts;
        throw new AppException(ErrorCode.INVALID_CREDENTIALS,
                "Tên đăng nhập hoặc mật khẩu không đúng. Số lần thử còn lại: " + remaining);
    }

    /**
     * Clear Redis lockout data on successful login.
     */
    private void clearRedisLock(String username, String identifier) {
        redisService.delete(String.format(LOGIN_FAIL_KEY, username, identifier));
        redisService.delete(String.format(LOGIN_LOCK_KEY, username, identifier));
    }

    /**
     * Hash refresh token using SHA-256 only for fast DB lookup.
     */
    private String hashRefreshToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] sha256Hash = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return bytesToHex(sha256Hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }

    private static String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }

    private void saveForgotPasswordState(String flowId, ForgotPasswordState state, long expiration) {
        try {
            String json = objectMapper.writeValueAsString(state);
            redisService.setEx(String.format(FORGOT_PASSWORD_KEY, flowId), json, expiration, TimeUnit.SECONDS);
        } catch (JsonProcessingException e) {
            log.error("Error serializing ForgotPasswordState", e);
            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    private ForgotPasswordState getForgotPasswordState(String flowId) {
        String json = redisService.get(String.format(FORGOT_PASSWORD_KEY, flowId));
        if (json == null)
            return null;
        try {
            return objectMapper.readValue(json, ForgotPasswordState.class);
        } catch (JsonProcessingException e) {
            log.error("Error deserializing ForgotPasswordState", e);
            return null;
        }
    }

    @Override
    public AuthMeResponse getMe() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || authentication.getPrincipal() instanceof String) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userDetails.getUser();

        Set<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(auth -> auth.startsWith("ROLE_"))
                .map(auth -> auth.substring(5))
                .collect(Collectors.toSet());

        Set<String> permissions = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(auth -> !auth.startsWith("ROLE_"))
                .collect(Collectors.toSet());

        return AuthMeResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .roles(roles)
                .permissions(permissions)
                .build();
    }
}
