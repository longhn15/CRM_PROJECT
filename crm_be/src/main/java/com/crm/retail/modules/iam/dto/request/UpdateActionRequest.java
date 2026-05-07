package com.crm.retail.modules.iam.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateActionRequest {
    @NotBlank(message = "Tên action không được để trống")
    private String name;
}
