package com.crm.retail.modules.user.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;
import com.crm.retail.modules.user.constant.StaffStatus;
import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateStaffRequest {

    @NotBlank(message = "Họ tên không được để trống")
    private String fullName;
    
    @com.crm.retail.common.validation.ValidVNPhone
    private String phone;
    
    private LocalDate dob;
    private String address;
    private String position;

    @NotBlank(message = "Mã phòng ban không được để trống")
    private String departmentId;
    
    private StaffStatus status;
    
    private LocalDate joiningDate;
}
