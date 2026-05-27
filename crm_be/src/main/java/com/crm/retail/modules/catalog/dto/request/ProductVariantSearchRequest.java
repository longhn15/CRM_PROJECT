package com.crm.retail.modules.catalog.dto.request;

import com.crm.retail.modules.catalog.constant.ProductVariantStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductVariantSearchRequest {
    private String keyword;
    private ProductVariantStatus status;
    private int page = 1;
    private int size = 10;
    private Boolean includeDeleted;
}
