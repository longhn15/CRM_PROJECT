package com.crm.retail.modules.iam.mapper;

import com.crm.retail.modules.iam.dto.request.CreateModuleRequest;
import com.crm.retail.modules.iam.dto.request.UpdateModuleRequest;
import com.crm.retail.modules.iam.dto.response.ModuleResponse;
import com.crm.retail.modules.iam.entity.Module;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-05-04T15:56:57+0700",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 22.0.2 (Oracle Corporation)"
)
@Component
public class ModuleMapperImpl implements ModuleMapper {

    @Override
    public Module toEntity(CreateModuleRequest request) {
        if ( request == null ) {
            return null;
        }

        Module.ModuleBuilder module = Module.builder();

        module.code( request.getCode() );
        module.name( request.getName() );
        module.description( request.getDescription() );

        return module.build();
    }

    @Override
    public ModuleResponse toResponse(Module module) {
        if ( module == null ) {
            return null;
        }

        ModuleResponse moduleResponse = new ModuleResponse();

        moduleResponse.setId( module.getId() );
        moduleResponse.setCode( module.getCode() );
        moduleResponse.setName( module.getName() );
        moduleResponse.setDescription( module.getDescription() );
        moduleResponse.setCreatedAt( module.getCreatedAt() );
        moduleResponse.setCreatedBy( module.getCreatedBy() );
        moduleResponse.setUpdatedAt( module.getUpdatedAt() );
        moduleResponse.setUpdatedBy( module.getUpdatedBy() );
        moduleResponse.setDeletedAt( module.getDeletedAt() );
        moduleResponse.setDeletedBy( module.getDeletedBy() );

        return moduleResponse;
    }

    @Override
    public void updateModule(Module module, UpdateModuleRequest request) {
        if ( request == null ) {
            return;
        }

        module.setName( request.getName() );
        module.setDescription( request.getDescription() );
    }
}
