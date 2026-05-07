package com.crm.retail.modules.iam.mapper;

import com.crm.retail.modules.iam.dto.request.CreateRoleRequest;
import com.crm.retail.modules.iam.dto.request.UpdateRoleRequest;
import com.crm.retail.modules.iam.dto.response.RoleResponse;
import com.crm.retail.modules.iam.entity.Role;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-05-04T15:56:57+0700",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 22.0.2 (Oracle Corporation)"
)
@Component
public class RoleMapperImpl implements RoleMapper {

    @Override
    public Role toEntity(CreateRoleRequest request) {
        if ( request == null ) {
            return null;
        }

        Role.RoleBuilder role = Role.builder();

        role.code( request.getCode() );
        role.name( request.getName() );
        role.description( request.getDescription() );

        return role.build();
    }

    @Override
    public RoleResponse toResponse(Role role) {
        if ( role == null ) {
            return null;
        }

        RoleResponse.RoleResponseBuilder roleResponse = RoleResponse.builder();

        roleResponse.id( role.getId() );
        roleResponse.code( role.getCode() );
        roleResponse.name( role.getName() );
        roleResponse.description( role.getDescription() );
        roleResponse.status( role.getStatus() );
        roleResponse.createdAt( role.getCreatedAt() );
        roleResponse.createdBy( role.getCreatedBy() );
        roleResponse.updatedAt( role.getUpdatedAt() );
        roleResponse.updatedBy( role.getUpdatedBy() );
        roleResponse.deletedAt( role.getDeletedAt() );
        roleResponse.deletedBy( role.getDeletedBy() );

        return roleResponse.build();
    }

    @Override
    public void updateRole(Role role, UpdateRoleRequest request) {
        if ( request == null ) {
            return;
        }

        role.setName( request.getName() );
        role.setDescription( request.getDescription() );
        role.setStatus( request.getStatus() );
    }
}
