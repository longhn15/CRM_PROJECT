package com.crm.retail.modules.catalog.dto.request;

import com.crm.retail.modules.catalog.constant.ProductVariantStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class CreateProductVariantRequest {

    @NotBlank(message = "Mã SKU không được để trống")
    private String sku;

    private String name;

    private String barcode;

    private ProductVariantStatus status;

    private List<String> mediaIds;
}
