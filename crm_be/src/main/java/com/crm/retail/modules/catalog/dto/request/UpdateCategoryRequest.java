package com.crm.retail.modules.catalog.dto.request;

import com.crm.retail.modules.catalog.constant.CategoryStatus;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateCategoryRequest {
    @Size(max = 255, message = "Tên danh mục không được vượt quá 255 ký tự")
    private String name;

    private String description;
    
    private CategoryStatus status;
    
    private String parentId;
}
