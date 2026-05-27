package com.crm.retail.modules.catalog.dto.request;

import com.crm.retail.modules.catalog.constant.ProductVariantStatus;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class UpdateProductVariantRequest {

    private String sku;

    private String name;

    private String barcode;

    private ProductVariantStatus status;

    private List<String> mediaIds;
    
    private List<String> attributeValueIds;
}
