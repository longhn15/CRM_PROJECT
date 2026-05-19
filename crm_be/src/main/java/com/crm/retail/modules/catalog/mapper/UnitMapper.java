package com.crm.retail.modules.catalog.mapper;

import com.crm.retail.modules.catalog.dto.request.CreateUnitRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateUnitRequest;
import com.crm.retail.modules.catalog.dto.response.UnitResponse;
import com.crm.retail.modules.catalog.entity.Unit;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface UnitMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    Unit toEntity(CreateUnitRequest request);

    @Mapping(target = "status", expression = "java(unit.getDeletedAt() != null ? com.crm.retail.modules.catalog.constant.UnitStatus.DELETED : unit.getStatus())")
    UnitResponse toResponse(Unit unit);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "code", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    void updateUnit(@MappingTarget Unit unit, UpdateUnitRequest request);
}
