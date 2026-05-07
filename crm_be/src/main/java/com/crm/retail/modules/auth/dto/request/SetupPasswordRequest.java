package com.crm.retail.modules.auth.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SetupPasswordRequest {
    
    @NotBlank(message = "Mật khẩu mới không được để trống")
    private String newPassword;
    
    @NotBlank(message = "Mật khẩu xác nhận không được để trống")
    private String confirmPassword;
}
