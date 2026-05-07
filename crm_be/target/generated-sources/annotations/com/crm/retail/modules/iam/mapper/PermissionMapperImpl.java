package com.crm.retail.modules.iam.mapper;

import com.crm.retail.modules.iam.dto.request.CreatePermissionRequest;
import com.crm.retail.modules.iam.dto.request.UpdatePermissionRequest;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;
import com.crm.retail.modules.iam.entity.Action;
import com.crm.retail.modules.iam.entity.Permission;
import com.crm.retail.modules.iam.entity.Resource;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-05-04T15:56:57+0700",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 22.0.2 (Oracle Corporation)"
)
@Component
public class PermissionMapperImpl implements PermissionMapper {

    @Override
    public Permission toEntity(CreatePermissionRequest request) {
        if ( request == null ) {
            return null;
        }

        Permission.PermissionBuilder permission = Permission.builder();

        permission.code( request.getCode() );
        permission.name( request.getName() );
        permission.scope( request.getScope() );
        permission.description( request.getDescription() );

        return permission.build();
    }

    @Override
    public PermissionResponse toResponse(Permission permission) {
        if ( permission == null ) {
            return null;
        }

        PermissionResponse permissionResponse = new PermissionResponse();

        permissionResponse.setResourceId( permissionResourceId( permission ) );
        permissionResponse.setResourceCode( permissionResourceCode( permission ) );
        permissionResponse.setResourceName( permissionResourceName( permission ) );
        permissionResponse.setActionId( permissionActionId( permission ) );
        permissionResponse.setActionCode( permissionActionCode( permission ) );
        permissionResponse.setActionName( permissionActionName( permission ) );
        permissionResponse.setId( permission.getId() );
        permissionResponse.setCode( permission.getCode() );
        permissionResponse.setName( permission.getName() );
        permissionResponse.setScope( permission.getScope() );
        permissionResponse.setDescription( permission.getDescription() );
        permissionResponse.setCreatedAt( permission.getCreatedAt() );
        permissionResponse.setCreatedBy( permission.getCreatedBy() );
        permissionResponse.setUpdatedAt( permission.getUpdatedAt() );
        permissionResponse.setUpdatedBy( permission.getUpdatedBy() );
        permissionResponse.setDeletedAt( permission.getDeletedAt() );
        permissionResponse.setDeletedBy( permission.getDeletedBy() );

        return permissionResponse;
    }

    @Override
    public void updatePermission(Permission permission, UpdatePermissionRequest request) {
        if ( request == null ) {
            return;
        }

        permission.setName( request.getName() );
        permission.setScope( request.getScope() );
        permission.setDescription( request.getDescription() );
    }

    private String permissionResourceId(Permission permission) {
        if ( permission == null ) {
            return null;
        }
        Resource resource = permission.getResource();
        if ( resource == null ) {
            return null;
        }
        String id = resource.getId();
        if ( id == null ) {
            return null;
        }
        return id;
    }

    private String permissionResourceCode(Permission permission) {
        if ( permission == null ) {
            return null;
        }
        Resource resource = permission.getResource();
        if ( resource == null ) {
            return null;
        }
        String code = resource.getCode();
        if ( code == null ) {
            return null;
        }
        return code;
    }

    private String permissionResourceName(Permission permission) {
        if ( permission == null ) {
            return null;
        }
        Resource resource = permission.getResource();
        if ( resource == null ) {
            return null;
        }
        String name = resource.getName();
        if ( name == null ) {
            return null;
        }
        return name;
    }

    private String permissionActionId(Permission permission) {
        if ( permission == null ) {
            return null;
        }
        Action action = permission.getAction();
        if ( action == null ) {
            return null;
        }
        String id = action.getId();
        if ( id == null ) {
            return null;
        }
        return id;
    }

    private String permissionActionCode(Permission permission) {
        if ( permission == null ) {
            return null;
        }
        Action action = permission.getAction();
        if ( action == null ) {
            return null;
        }
        String code = action.getCode();
        if ( code == null ) {
            return null;
        }
        return code;
    }

    private String permissionActionName(Permission permission) {
        if ( permission == null ) {
            return null;
        }
        Action action = permission.getAction();
        if ( action == null ) {
            return null;
        }
        String name = action.getName();
        if ( name == null ) {
            return null;
        }
        return name;
    }
}
