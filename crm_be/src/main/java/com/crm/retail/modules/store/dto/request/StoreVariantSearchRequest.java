package com.crm.retail.modules.store.dto.request;

import com.crm.retail.modules.store.constant.StoreVariantStatus;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StoreVariantSearchRequest {

    private String storeId;
    private String productId;
    private StoreVariantStatus status;
    private Boolean isSellable;
    private Boolean isDisplayed;
    private String keyword;

    @Builder.Default
    private Integer page = 1;

    @Builder.Default
    private Integer size = 10;
}
