package com.crm.retail.modules.store.dto.response;

import com.crm.retail.modules.store.constant.StoreVariantStatus;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StoreVariantResponse {
    private String id;
    private String storeId;
    private String storeName;
    private String storeCode;
    private String productId;
    private String productName;
    private String productCode;
    private String variantId;
    private String variantSku;
    private String variantName;
    private StoreVariantStatus status;
    private Boolean isSellable;
    private Boolean isDisplayed;
    private Integer reorderPoint;
    private Integer safetyStock;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
}
