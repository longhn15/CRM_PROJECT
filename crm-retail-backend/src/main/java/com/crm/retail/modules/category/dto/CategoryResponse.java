package com.crm.retail.modules.category.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CategoryResponse {
    private Long id;
    private String categoryCode;
    private String name;
    private String description;
    private String status;
}
