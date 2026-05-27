package com.crm.retail.modules.inventory.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InventorySearchRequest {
    private String storeId;
    private String keyword;
    private String expiryFilter;
    private String stockFilter;
}
