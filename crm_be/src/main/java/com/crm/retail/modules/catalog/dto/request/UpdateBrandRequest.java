package com.crm.retail.modules.catalog.dto.request;

import com.crm.retail.modules.catalog.constant.BrandStatus;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateBrandRequest {
    @Size(max = 255, message = "Tên thương hiệu không được vượt quá 255 ký tự")
    private String name;

    private BrandStatus status;
}
