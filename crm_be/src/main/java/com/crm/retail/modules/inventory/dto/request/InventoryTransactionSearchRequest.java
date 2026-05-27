package com.crm.retail.modules.inventory.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InventoryTransactionSearchRequest {
    private String storeId;
    private String variantId;
    private String keyword;
    private String transactionType;
    private String startDate; // yyyy-MM-dd
    private String endDate;   // yyyy-MM-dd
    private int page = 1;
    private int size = 10;
}
