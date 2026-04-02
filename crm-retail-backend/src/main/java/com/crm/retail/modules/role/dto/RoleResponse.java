package com.crm.retail.modules.role.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class RoleResponse {
    private Long id;
    private String code;
    private String name;
    private String description;
    private List<PermissionResponse> permissions;
}
