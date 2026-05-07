package com.crm.retail.modules.user.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StaffResponse {
    private String id;
    private String userId;
    private String employeeCode;
    private String fullName;
    private String phone;
    private String status;
    private java.time.LocalDate dob;
    private String address;
    private String position;
    private String departmentId;
    private String departmentName;
    private java.time.LocalDate joiningDate;
    private LocalDateTime createdAt;
}
