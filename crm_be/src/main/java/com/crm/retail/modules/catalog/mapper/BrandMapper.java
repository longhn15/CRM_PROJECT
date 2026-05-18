package com.crm.retail.modules.catalog.mapper;

import com.crm.retail.modules.catalog.dto.request.CreateBrandRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateBrandRequest;
import com.crm.retail.modules.catalog.dto.response.BrandResponse;
import com.crm.retail.modules.catalog.entity.Brand;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface BrandMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    Brand toEntity(CreateBrandRequest request);

    @Mapping(target = "status", expression = "java(brand.getDeletedAt() != null ? com.crm.retail.modules.catalog.constant.BrandStatus.DELETED : brand.getStatus())")
    BrandResponse toResponse(Brand brand);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "code", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    void updateBrand(@MappingTarget Brand brand, UpdateBrandRequest request);
}
