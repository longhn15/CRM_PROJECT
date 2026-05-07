package com.crm.retail.modules.iam.mapper;

import com.crm.retail.modules.iam.dto.request.CreatePermissionRequest;
import com.crm.retail.modules.iam.dto.request.UpdatePermissionRequest;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;
import com.crm.retail.modules.iam.entity.Permission;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface PermissionMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "resource", ignore = true)
    @Mapping(target = "action", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    Permission toEntity(CreatePermissionRequest request);

    @Mapping(target = "resourceId", source = "resource.id")
    @Mapping(target = "resourceCode", source = "resource.code")
    @Mapping(target = "resourceName", source = "resource.name")
    @Mapping(target = "actionId", source = "action.id")
    @Mapping(target = "actionCode", source = "action.code")
    @Mapping(target = "actionName", source = "action.name")
    PermissionResponse toResponse(Permission permission);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "code", ignore = true)
    @Mapping(target = "resource", ignore = true)
    @Mapping(target = "action", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    void updatePermission(@MappingTarget Permission permission, UpdatePermissionRequest request);
}
