package com.crm.retail.modules.iam.dto.request;

import com.crm.retail.modules.iam.constant.PermissionScope;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreatePermissionRequest {
    @NotBlank(message = "Mã permission không được để trống")
    private String code;

    @NotBlank(message = "Tên permission không được để trống")
    private String name;

    @NotBlank(message = "Resource ID không được để trống")
    private String resourceId;

    @NotBlank(message = "Action ID không được để trống")
    private String actionId;

    @NotNull(message = "Scope không được để trống")
    private PermissionScope scope;

    private String description;
}
