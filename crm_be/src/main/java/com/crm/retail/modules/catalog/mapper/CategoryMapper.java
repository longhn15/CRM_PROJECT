package com.crm.retail.modules.catalog.mapper;

import com.crm.retail.modules.catalog.dto.request.CreateCategoryRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateCategoryRequest;
import com.crm.retail.modules.catalog.dto.response.CategoryResponse;
import com.crm.retail.modules.catalog.entity.Category;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface CategoryMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    Category toEntity(CreateCategoryRequest request);

    @Mapping(target = "status", expression = "java(category.getDeletedAt() != null ? com.crm.retail.modules.catalog.constant.CategoryStatus.DELETED : category.getStatus())")
    @Mapping(target = "parentName", source = "parent.name")
    CategoryResponse toResponse(Category category);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "code", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    void updateCategory(@MappingTarget Category category, UpdateCategoryRequest request);
}
