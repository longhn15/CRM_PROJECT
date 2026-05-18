package com.crm.retail.modules.catalog.dto.request;

import com.crm.retail.modules.catalog.constant.UnitStatus;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UnitSearchRequest {
    private String keyword;
    private UnitStatus status;
    private Boolean includeDeleted;

    @Builder.Default
    private Integer page = 1;

    @Builder.Default
    private Integer size = 10;
}
