package com.crm.retail.modules.catalog.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AttributeTypeRequest {

    @NotBlank(message = "Tên loại thuộc tính không được để trống")
    @Size(max = 100, message = "Tên loại thuộc tính không được quá 100 ký tự")
    private String name;

    @NotBlank(message = "Mã loại thuộc tính không được để trống")
    @Size(max = 100, message = "Mã loại thuộc tính không được quá 100 ký tự")
    private String code;
}
