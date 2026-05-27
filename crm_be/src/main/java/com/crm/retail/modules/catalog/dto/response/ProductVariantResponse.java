package com.crm.retail.modules.catalog.dto.response;

import com.crm.retail.modules.catalog.constant.ProductVariantStatus;
import com.crm.retail.modules.media.dto.response.MediaResponse;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
public class ProductVariantResponse {
    private String id;
    private String productId;
    private String productCode;
    private String productName;
    private String unitName;
    private String name;
    private String sku;
    private String barcode;
    private ProductVariantStatus status;
    private Boolean isDefault;
    private List<MediaResponse> media;
    private List<ProductAttributeValueResponse> attributeValues;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
}
