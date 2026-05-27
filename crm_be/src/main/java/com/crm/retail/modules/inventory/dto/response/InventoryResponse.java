package com.crm.retail.modules.inventory.dto.response;

import lombok.*;
import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventoryResponse {
    private String id;
    private String storeId;
    private String variantId;
    private String batchCode;
    private LocalDate expiryDate;
    private Integer onHandQty;
    private Integer reservedQty;
    
    // Enriched fields
    private String sku;
    private String variantName;
    private String unitName;
    private String storeName;
    
    private java.math.BigDecimal averageCost;
    private java.math.BigDecimal estimatedValue;
}
