package com.crm.retail.modules.category.mapper;

import com.crm.retail.modules.category.dto.CategoryResponse;
import com.crm.retail.modules.category.entity.Category;
import org.mapstruct.Mapper;

@Mapper
public interface CategoryMapper {
    CategoryResponse toCategoryResponse(Category category);
}
