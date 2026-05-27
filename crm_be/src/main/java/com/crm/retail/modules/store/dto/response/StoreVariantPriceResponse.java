package com.crm.retail.modules.store.dto.response;

import com.crm.retail.modules.store.constant.StoreVariantPriceStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StoreVariantPriceResponse {
    private String id;
    private String storeId;
    private String storeName;
    private String variantId;
    private String variantName;
    private String variantSku;
    private BigDecimal sellingPrice;
    private String currency;
    private LocalDateTime startAt;
    private LocalDateTime endAt;
    private StoreVariantPriceStatus status;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
}
