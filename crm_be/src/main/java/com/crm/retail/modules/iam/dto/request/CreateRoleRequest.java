package com.crm.retail.modules.iam.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateRoleRequest {

    @NotBlank(message = "Role code is required")
    @Size(max = 50, message = "Role code must be less than 50 characters")
    private String code;

    @NotBlank(message = "Role name is required")
    @Size(max = 255, message = "Role name must be less than 255 characters")
    private String name;

    private String description;
}
