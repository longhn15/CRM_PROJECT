package com.crm.retail.modules.role.mapper;

import com.crm.retail.modules.role.dto.PermissionResponse;
import com.crm.retail.modules.role.dto.RoleResponse;
import com.crm.retail.modules.role.entity.Permission;
import com.crm.retail.modules.role.entity.Role;
import com.crm.retail.modules.role.entity.RolePermission;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Mapper
public interface RoleMapper {

    @Mapping(target = "permissions", expression = "java(mapPermissions(role.getRolePermissions()))")
    RoleResponse toRoleResponse(Role role);

    PermissionResponse toPermissionResponse(Permission permission);

    default List<PermissionResponse> mapPermissions(Set<RolePermission> rolePermissions) {
        if (rolePermissions == null) return List.of();
        return rolePermissions.stream()
                .map(rp -> toPermissionResponse(rp.getPermission()))
                .collect(Collectors.toList());
    }
}
