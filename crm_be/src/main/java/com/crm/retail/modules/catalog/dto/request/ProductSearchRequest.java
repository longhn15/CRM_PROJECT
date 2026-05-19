package com.crm.retail.modules.catalog.dto.request;

import com.crm.retail.modules.catalog.constant.ProductStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductSearchRequest {
    private String keyword;
    private ProductStatus status;
    private String categoryId;
    private String brandId;
    private int page = 1;
    private int size = 10;
    private Boolean includeDeleted;
}
