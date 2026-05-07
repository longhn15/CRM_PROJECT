package com.crm.retail.modules.iam.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateResourceRequest {
    @NotBlank(message = "Module ID không được để trống")
    private String moduleId;

    @NotBlank(message = "Mã resource không được để trống")
    private String code;

    @NotBlank(message = "Tên resource không được để trống")
    private String name;
}
