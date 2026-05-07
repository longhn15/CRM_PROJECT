package com.crm.retail.modules.iam.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignUserPermissionsRequest {

    @NotNull(message = "Danh sách quyền không được để null")
    @Valid
    private Set<AssignUserPermissionItem> permissions;
}
