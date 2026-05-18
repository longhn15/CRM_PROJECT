package com.crm.retail.modules.catalog.dto.request;

import com.crm.retail.modules.catalog.constant.BrandStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateBrandRequest {
    @NotBlank(message = "Mã thương hiệu không được để trống")
    @Size(max = 50, message = "Mã thương hiệu không được vượt quá 50 ký tự")
    private String code;

    @NotBlank(message = "Tên thương hiệu không được để trống")
    @Size(max = 255, message = "Tên thương hiệu không được vượt quá 255 ký tự")
    private String name;

    private BrandStatus status = BrandStatus.ACTIVE;
}
