package com.crm.retail.modules.catalog.dto.response;

import com.crm.retail.modules.catalog.constant.ProductStatus;
import com.crm.retail.modules.media.dto.response.MediaResponse;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
public class ProductResponse {
    private String id;
    private String code;
    private String name;
    private String description;
    private ProductStatus status;
    private String categoryId;
    private CategoryResponse category;
    private String brandId;
    private BrandResponse brand;
    private String unitId;
    private UnitResponse unit;
    private List<MediaResponse> media;
    private List<ProductAttributeValueResponse> attributeValues;
    private List<ProductVariantResponse> variants;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
    private LocalDateTime deletedAt;
    private String deletedBy;
}
