package com.crm.retail.modules.user.dto.response;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UserResponse {
    String id;
    String username;
    String email;
    String status;
    
    // From StaffProfile
    String fullName;
    String employeeCode;
    String phone;
    String departmentId;
    String departmentName;
    String position;
    
    // From UserRoles
    List<String> roleIds;
    List<String> roleNames;
    
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
}
