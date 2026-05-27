package com.crm.retail.modules.inventory.dto.response;

import com.crm.retail.modules.inventory.constant.InventoryRefType;
import com.crm.retail.modules.inventory.constant.InventoryTransactionType;
import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventoryTransactionResponse {
    private String id;
    private String storeId;
    private String variantId;
    private InventoryTransactionType transactionType;
    private InventoryRefType refType;
    private String refId;
    private Integer qty; // Mapped from qtyChange
    private String batchCode;
    private LocalDateTime createdAt;
    private String operatorId; // Mapped from createdBy
    
    // Enriched fields
    private String variantName;
    private String sku;
    private String unitName;
}
