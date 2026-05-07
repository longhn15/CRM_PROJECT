package com.crm.retail.modules.iam.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateActionRequest {
    @NotBlank(message = "Mã action không được để trống")
    private String code;

    @NotBlank(message = "Tên action không được để trống")
    private String name;
}
