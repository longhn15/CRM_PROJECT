package com.crm.retail.modules.catalog.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class BatchProductVariantRequest {

    @NotBlank(message = "Mã SKU không được để trống")
    private String sku;

    private String name;

    private String barcode;

    private Boolean isDefault = false;

    private List<String> attributeValueIds;

    private List<String> mediaIds;
}
