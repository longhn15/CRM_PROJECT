package com.crm.retail.modules.iam.mapper;

import com.crm.retail.modules.iam.dto.request.CreateModuleRequest;
import com.crm.retail.modules.iam.dto.request.UpdateModuleRequest;
import com.crm.retail.modules.iam.dto.response.ModuleResponse;
import com.crm.retail.modules.iam.entity.Module;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface ModuleMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    Module toEntity(CreateModuleRequest request);

    ModuleResponse toResponse(Module module);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "code", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    void updateModule(@MappingTarget Module module, UpdateModuleRequest request);
}
