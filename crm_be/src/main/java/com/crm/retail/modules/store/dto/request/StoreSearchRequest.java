package com.crm.retail.modules.store.dto.request;

import com.crm.retail.modules.store.constant.StoreStatus;
import com.crm.retail.modules.store.constant.StoreType;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StoreSearchRequest {
    private String keyword;
    private StoreType type;
    private StoreStatus status;
    private String province;
    private String district;
    private String ward;
    private Boolean includeDeleted;

    @Builder.Default
    private Integer page = 1;

    @Builder.Default
    private Integer size = 10;
}
