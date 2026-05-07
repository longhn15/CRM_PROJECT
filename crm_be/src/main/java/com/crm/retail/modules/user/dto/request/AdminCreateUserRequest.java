package com.crm.retail.modules.user.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminCreateUserRequest {

    @NotBlank(message = "Username không được để trống")
    private String username;

    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không đúng định dạng")
    private String email;

    @NotBlank(message = "Họ tên không được để trống")
    private String fullName;

    @com.crm.retail.common.validation.ValidVNPhone
    private String phone;

    @NotBlank(message = "Mã nhân viên không được để trống")
    private String employeeCode;

    private java.time.LocalDate dob;
    
    private String address;
    
    private String position;
    
    @NotBlank(message = "Mã phòng ban không được để trống")
    private String departmentId;
    
    private java.time.LocalDate joiningDate;

    @NotEmpty(message = "Danh sách Role không được để trống")
    private Set<String> roleIds;
}
