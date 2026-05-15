package com.crm.retail.modules.user.mapper;

import org.mapstruct.Mapper;

import com.crm.retail.modules.auth.dto.request.SignupRequest;
import com.crm.retail.modules.user.constant.UserStatus;
import com.crm.retail.modules.user.dto.response.UserResponse;
import com.crm.retail.modules.user.entity.User;

@Mapper(componentModel = "spring")
public interface UserMapper {

    default User toEntity(SignupRequest request) {
        if (request == null) {
            return null;
        }

        return User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .passwordHash(request.getPassword())
                .status(UserStatus.PENDING_VERIFICATION)
                .tokenVersion(0)
                .failedLoginCount(0)
                .build();
    }

    default UserResponse toResponse(User user) {
        if (user == null) {
            return null;
        }

        String fullName = null;
        String employeeCode = null;
        String phone = null;
        String departmentId = null;
        String departmentName = null;
        String position = null;

        if (user.getStaffProfile() != null) {
            fullName = user.getStaffProfile().getFullName();
            employeeCode = user.getStaffProfile().getEmployeeCode();
            phone = user.getStaffProfile().getPhone();
            position = user.getStaffProfile().getPosition();

            if (user.getStaffProfile().getDepartment() != null) {
                departmentId = user.getStaffProfile().getDepartment().getId();
                departmentName = user.getStaffProfile().getDepartment().getName();
            }
        }

        String status = user.getStatus() != null ? user.getStatus().name() : null;
        if (user.getDeletedAt() != null) {
            status = "DELETED";
        }

        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .status(status)
                .fullName(fullName != null ? fullName : user.getUsername())
                .employeeCode(employeeCode)
                .phone(phone)
                .departmentId(departmentId)
                .departmentName(departmentName)
                .position(position)
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }

    default UserResponse toResponseWithRoles(User user) {
        UserResponse response = toResponse(user);

        if (user != null && user.getUserRoles() != null && response != null) {
            response.setRoleIds(
                    user.getUserRoles().stream()
                            .map(ur -> ur.getRole() != null ? ur.getRole().getId() : null)
                            .filter(java.util.Objects::nonNull)
                            .toList());
            response.setRoleNames(
                    user.getUserRoles().stream()
                            .map(ur -> ur.getRole() != null ? ur.getRole().getName() : null)
                            .filter(java.util.Objects::nonNull)
                            .toList());
        }

        return response;
    }
}
