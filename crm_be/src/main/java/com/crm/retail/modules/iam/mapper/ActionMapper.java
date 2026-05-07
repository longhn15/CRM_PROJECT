package com.crm.retail.modules.iam.mapper;

import com.crm.retail.modules.iam.dto.request.CreateActionRequest;
import com.crm.retail.modules.iam.dto.request.UpdateActionRequest;
import com.crm.retail.modules.iam.dto.response.ActionResponse;
import com.crm.retail.modules.iam.entity.Action;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface ActionMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    Action toEntity(CreateActionRequest request);

    ActionResponse toResponse(Action action);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "code", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    void updateAction(@MappingTarget Action action, UpdateActionRequest request);
}
