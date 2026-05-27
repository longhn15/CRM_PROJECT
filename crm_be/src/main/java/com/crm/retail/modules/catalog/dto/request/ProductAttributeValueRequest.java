package com.crm.retail.modules.catalog.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProductAttributeValueRequest {

    @NotBlank(message = "ID loại thuộc tính không được để trống")
    private String attributeTypeId;

    @NotBlank(message = "Giá trị thuộc tính không được để trống")
    private String value;
}
