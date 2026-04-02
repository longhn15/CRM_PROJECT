package com.crm.retail.modules.role.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PermissionResponse {
    private Long id;
    private String code;
    private String name;
    private String description;
}
