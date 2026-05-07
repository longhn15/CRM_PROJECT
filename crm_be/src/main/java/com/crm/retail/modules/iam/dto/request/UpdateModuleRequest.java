package com.crm.retail.modules.iam.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateModuleRequest {
    @NotBlank(message = "Tên Module không được để trống")
    @Size(max = 255, message = "Tên Module không được vượt quá 255 ký tự")
    private String name;

    private String description;
}
