package com.crm.retail.modules.catalog.dto.request;

import com.crm.retail.modules.catalog.constant.CategoryStatus;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategorySearchRequest {
    private String keyword;
    private CategoryStatus status;
    private Boolean includeDeleted;
    private String parentId;

    @Builder.Default
    private Integer page = 1;

    @Builder.Default
    private Integer size = 10;
}

