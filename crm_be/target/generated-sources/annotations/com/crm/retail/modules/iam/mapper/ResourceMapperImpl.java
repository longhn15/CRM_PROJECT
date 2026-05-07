package com.crm.retail.modules.iam.mapper;

import com.crm.retail.modules.iam.dto.request.CreateResourceRequest;
import com.crm.retail.modules.iam.dto.request.UpdateResourceRequest;
import com.crm.retail.modules.iam.dto.response.ResourceResponse;
import com.crm.retail.modules.iam.entity.Module;
import com.crm.retail.modules.iam.entity.Resource;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-05-04T15:56:57+0700",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 22.0.2 (Oracle Corporation)"
)
@Component
public class ResourceMapperImpl implements ResourceMapper {

    @Override
    public Resource toEntity(CreateResourceRequest request) {
        if ( request == null ) {
            return null;
        }

        Resource.ResourceBuilder resource = Resource.builder();

        resource.code( request.getCode() );
        resource.name( request.getName() );

        return resource.build();
    }

    @Override
    public ResourceResponse toResponse(Resource resource) {
        if ( resource == null ) {
            return null;
        }

        ResourceResponse resourceResponse = new ResourceResponse();

        resourceResponse.setModuleId( resourceModuleId( resource ) );
        resourceResponse.setModuleCode( resourceModuleCode( resource ) );
        resourceResponse.setModuleName( resourceModuleName( resource ) );
        resourceResponse.setId( resource.getId() );
        resourceResponse.setCode( resource.getCode() );
        resourceResponse.setName( resource.getName() );
        resourceResponse.setCreatedAt( resource.getCreatedAt() );
        resourceResponse.setCreatedBy( resource.getCreatedBy() );
        resourceResponse.setUpdatedAt( resource.getUpdatedAt() );
        resourceResponse.setUpdatedBy( resource.getUpdatedBy() );
        resourceResponse.setDeletedAt( resource.getDeletedAt() );
        resourceResponse.setDeletedBy( resource.getDeletedBy() );

        return resourceResponse;
    }

    @Override
    public void updateResource(Resource resource, UpdateResourceRequest request) {
        if ( request == null ) {
            return;
        }

        resource.setName( request.getName() );
    }

    private String resourceModuleId(Resource resource) {
        if ( resource == null ) {
            return null;
        }
        Module module = resource.getModule();
        if ( module == null ) {
            return null;
        }
        String id = module.getId();
        if ( id == null ) {
            return null;
        }
        return id;
    }

    private String resourceModuleCode(Resource resource) {
        if ( resource == null ) {
            return null;
        }
        Module module = resource.getModule();
        if ( module == null ) {
            return null;
        }
        String code = module.getCode();
        if ( code == null ) {
            return null;
        }
        return code;
    }

    private String resourceModuleName(Resource resource) {
        if ( resource == null ) {
            return null;
        }
        Module module = resource.getModule();
        if ( module == null ) {
            return null;
        }
        String name = module.getName();
        if ( name == null ) {
            return null;
        }
        return name;
    }
}
