package com.crm.retail.modules.iam.dto.request;

import com.crm.retail.modules.iam.constant.OverrideType;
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
public class AssignUserPermissionItem {

    @NotBlank(message = "Permission ID không được để trống")
    private String permissionId;

    @NotNull(message = "Kiểu ghi đè không được để trống")
    private OverrideType overrideType;
}
