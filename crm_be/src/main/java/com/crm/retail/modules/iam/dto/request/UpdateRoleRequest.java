package com.crm.retail.modules.iam.dto.request;

import com.crm.retail.modules.iam.constant.RoleStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateRoleRequest {
    
    @NotBlank(message = "Tên role không được để trống")
    private String name;
    
    private String description;
    
    @NotNull(message = "Trạng thái không được để trống")
    private RoleStatus status;
}
