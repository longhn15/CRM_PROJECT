package com.crm.retail.modules.catalog.dto.request;

import com.crm.retail.modules.catalog.constant.ProductStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class CreateProductRequest {

    @NotBlank(message = "Mã sản phẩm không được để trống")
    private String code;

    @NotBlank(message = "Tên sản phẩm không được để trống")
    private String name;

    private String description;

    private ProductStatus status;

    private String categoryId;

    private String brandId;

    private String unitId;

    private String barcode;

    private List<String> mediaIds;
}
