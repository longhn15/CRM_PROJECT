package com.crm.retail.modules.user.service.impl;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.exception.ValidationException;
import com.crm.retail.common.service.EmailService;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.auth.service.AuthService;
import com.crm.retail.modules.iam.dto.request.AssignRolesRequest;
import com.crm.retail.modules.iam.service.UserRoleService;
import com.crm.retail.modules.user.constant.StaffStatus;
import com.crm.retail.modules.user.constant.UserStatus;
import com.crm.retail.modules.user.dto.request.AdminCreateUserRequest;
import com.crm.retail.modules.user.dto.request.UpdateUserRequest;
import com.crm.retail.modules.user.dto.request.UserSearchRequest;
import com.crm.retail.modules.user.dto.response.UserResponse;
import com.crm.retail.modules.user.dto.response.UserStatisticsResponse;
import com.crm.retail.modules.user.entity.Department;
import com.crm.retail.modules.user.entity.StaffProfile;
import com.crm.retail.modules.user.entity.User;
import com.crm.retail.modules.user.mapper.UserMapper;
import com.crm.retail.modules.user.repository.DepartmentRepository;
import com.crm.retail.modules.user.repository.StaffProfileRepository;
import com.crm.retail.modules.user.repository.UserRepository;
import com.crm.retail.modules.user.service.UserService;
import com.crm.retail.modules.user.specification.UserSpecification;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final StaffProfileRepository staffProfileRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRoleService userRoleService;
    private final AuthService authService;
    private final EmailService emailService;
    private final UserMapper userMapper;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Value("${app.frontend.setup-password-url:http://localhost:3000/first-time-setup}")
    private String setupPasswordUrl;

    @Override
    @Transactional
    public void approveUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        if (user.getStatus() != UserStatus.PENDING_VERIFICATION) {
            log.warn("User {} is not in PENDING_VERIFICATION status", userId);
            throw new AppException(ErrorCode.USER_ALREADY_ACTIVE);
        }

        user.setStatus(UserStatus.ACTIVE);
        userRepository.save(user);

        // Gửi mail thông báo (HTML)
        String loginUrl = frontendUrl + "/login";
        emailService.sendUserApprovalEmail(user.getEmail(), user.getUsername(), loginUrl);
        log.info("User {} approved and notification email sent", userId);
    }

    @Override
    @Transactional
    public UserResponse createStaffAccount(AdminCreateUserRequest request) {
        // 1. Validate Uniqueness
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new AppException(ErrorCode.USER_NAME_DUPLICATED);
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AppException(ErrorCode.USER_EMAIL_DUPLICATED);
        }
        if (request.getPhone() != null && staffProfileRepository.existsByPhone(request.getPhone())) {
            throw new AppException(ErrorCode.PHONE_DUPLICATED);
        }

        String currentAdminId = SecurityUtils.getCurrentUserId().orElse(null);

        // 2. Create User
        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .passwordHash("N/A")
                .status(UserStatus.PENDING_VERIFICATION)
                .createdBy(currentAdminId)
                .updatedBy(currentAdminId)
                .tokenVersion(0)
                .failedLoginCount(0)
                .build();

        user = userRepository.save(user);

        Department department = null;
        if (StringUtils.hasText(request.getDepartmentId())) {
            department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));
        }

        // 3. Create Staff Profile
        String generatedEmployeeCode = generateEmployeeCode();
        StaffProfile profile = StaffProfile.builder()
                .user(user)
                .employeeCode(generatedEmployeeCode)
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .dob(request.getDob())
                .address(request.getAddress())
                .position(request.getPosition())
                .department(department)
                .joiningDate(request.getJoiningDate())
                .status(StaffStatus.ACTIVE)
                .createdBy(currentAdminId)
                .updatedBy(currentAdminId)
                .build();

        staffProfileRepository.save(profile);

        // 4. Assign Roles
        userRoleService.assignRoles(user.getId(), new AssignRolesRequest(request.getRoleIds()));

        // 5. Generate Token and Send Email
        String token = authService.generateSetupToken(user.getId());
        String setupLink = setupPasswordUrl + "?token=" + token;

        emailService.sendSetupPasswordEmail(user.getEmail(), request.getFullName(), setupLink);
        log.info("Staff account created and email sent for: {}", user.getUsername());
        return userMapper.toResponse(user);
    }

    @Override
    @Transactional
    public UserResponse updateUser(String id, UpdateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        // Validate
        Map<String, String> errors = new HashMap<>();

        if (!user.getEmail().equalsIgnoreCase(request.getEmail())
                && userRepository.existsByEmailAndIdNot(request.getEmail(), id)) {
            errors.put("email", "Email đã tồn tại trên hệ thống");
        }

        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }

        user.setEmail(request.getEmail());
        user.setStatus(request.getStatus());
        user.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse(null));

        user = userRepository.saveAndFlush(user);
        userRoleService.assignRoles(user.getId(), new AssignRolesRequest(request.getRoleIds()));
        return userMapper.toResponseWithRoles(user);
    }

    @Override
    @Transactional
    public void resendSetupEmail(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        if (user.getStatus() != UserStatus.PENDING_VERIFICATION) {
            throw new AppException(ErrorCode.USER_ALREADY_VERIFIED);
        }

        StaffProfile profile = user.getStaffProfile();
        if (profile == null) {
            profile = staffProfileRepository.findByUserId(userId)
                    .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        }

        String token = authService.generateSetupToken(user.getId());
        String setupLink = setupPasswordUrl + "?token=" + token;

        emailService.sendSetupPasswordEmail(user.getEmail(), profile.getFullName(), setupLink);

        log.info("Setup email resent for user: {}", user.getUsername());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserResponse> searchUsers(UserSearchRequest request) {
        Specification<User> spec = Specification.where(null);

        if (request.getStatus() != null) {
            spec = spec.and(UserSpecification.hasStatus(request.getStatus()));
        }

        if (StringUtils.hasText(request.getRoleId())) {
            spec = spec.and(UserSpecification.hasRole(request.getRoleId()));
        }

        if (StringUtils.hasText(request.getKeyword())) {
            List<String> fullTextIds = userRepository.findIdsByFullText(request.getKeyword());

            Specification<User> keywordSpec = UserSpecification.hasId(request.getKeyword())
                    .or(UserSpecification.usernameLike(request.getKeyword()))
                    .or(UserSpecification.emailLike(request.getKeyword()));

            if (!fullTextIds.isEmpty()) {
                keywordSpec = keywordSpec.or(UserSpecification.hasIdsIn(fullTextIds));
            }
            spec = spec.and(keywordSpec);
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(UserSpecification.isNotDeleted());
        } else {
            spec = spec.and(UserSpecification.isDeleted());
        }

        Pageable pageable = PageRequest.of(
                Math.max(request.getPage() - 1, 0),
                request.getSize(),
                Sort.by(Sort.Direction.ASC, "createdAt"));

        return userRepository.findAll(spec, pageable).map(userMapper::toResponseWithRoles);
    }

    @Override
    @Transactional(readOnly = true)
    public UserStatisticsResponse getStatistics() {
        long totalUsers = userRepository.countByDeletedAtIsNull();
        long activeUsers = userRepository.countByStatusAndDeletedAtIsNull(UserStatus.ACTIVE);

        return UserStatisticsResponse.builder()
                .totalUsers(totalUsers)
                .activeUsers(activeUsers)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getUserById(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        // Eagerly load roles for the response
        return userMapper.toResponseWithRoles(user);
    }

    @Override
    @Transactional
    public void deleteUser(String id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        if (user.getDeletedAt() != null) {
            throw new AppException(ErrorCode.USER_ALREADY_DELETED);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        String prefix = "__deleted__" + timestamp + "__";

        user.setUsername(prefix + user.getUsername());
        user.setEmail(prefix + user.getEmail());
        user.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        user.setDeletedBy(currentUserId);
        user.setTokenVersion(user.getTokenVersion() + 1);

        StaffProfile staffProfile = user.getStaffProfile();
        if (staffProfile != null) {
            staffProfile.setEmployeeCode(prefix + staffProfile.getEmployeeCode());
            if (StringUtils.hasText(staffProfile.getPhone())) {
                staffProfile.setPhone(prefix + staffProfile.getPhone());
            }
            staffProfile.setStatus(StaffStatus.TERMINATED);
            staffProfile.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
            staffProfile.setDeletedBy(currentUserId);
            staffProfileRepository.save(staffProfile);
        }

        userRepository.save(user);
    }

    @Override
    @Transactional
    public UserResponse restoreUser(String id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        if (user.getDeletedAt() == null) {
            throw new AppException(ErrorCode.USER_NOT_DELETED);
        }

        user.setUsername(StringUtil.removeDeletedPrefix(user.getUsername()));
        user.setEmail(StringUtil.removeDeletedPrefix(user.getEmail()));
        user.setDeletedAt(null);
        user.setDeletedBy(null);

        StaffProfile staffProfile = user.getStaffProfile();
        if (staffProfile != null) {
            staffProfile.setEmployeeCode(StringUtil.removeDeletedPrefix(staffProfile.getEmployeeCode()));
            if (StringUtils.hasText(staffProfile.getPhone())) {
                staffProfile.setPhone(StringUtil.removeDeletedPrefix(staffProfile.getPhone()));
            }
            staffProfile.setStatus(StaffStatus.ACTIVE);
            staffProfile.setDeletedAt(null);
            staffProfile.setDeletedBy(null);
            staffProfileRepository.save(staffProfile);
        }

        user = userRepository.save(user);
        return userMapper.toResponse(user);
    }

    private String generateEmployeeCode() {
        // Timestamp-based code avoids manual input and minimizes collision under
        // concurrent creates.
        String base = "EMP" + LocalDateTime.now(ZoneOffset.UTC).format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        String code = base;
        int suffix = 0;

        while (staffProfileRepository.existsByEmployeeCode(code)) {
            suffix++;
            code = base + "-" + suffix;
        }

        return code;
    }
}
