package com.crm.retail.modules.catalog.dto.request;

import com.crm.retail.modules.catalog.constant.BrandStatus;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BrandSearchRequest {
    private String keyword;
    private BrandStatus status;
    private Boolean includeDeleted;

    @Builder.Default
    private Integer page = 1;

    @Builder.Default
    private Integer size = 10;
}
