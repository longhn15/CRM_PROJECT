package com.crm.retail.modules.iam.mapper;

import com.crm.retail.modules.iam.dto.request.CreateActionRequest;
import com.crm.retail.modules.iam.dto.request.UpdateActionRequest;
import com.crm.retail.modules.iam.dto.response.ActionResponse;
import com.crm.retail.modules.iam.entity.Action;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-05-04T15:56:57+0700",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 22.0.2 (Oracle Corporation)"
)
@Component
public class ActionMapperImpl implements ActionMapper {

    @Override
    public Action toEntity(CreateActionRequest request) {
        if ( request == null ) {
            return null;
        }

        Action.ActionBuilder action = Action.builder();

        action.code( request.getCode() );
        action.name( request.getName() );

        return action.build();
    }

    @Override
    public ActionResponse toResponse(Action action) {
        if ( action == null ) {
            return null;
        }

        ActionResponse actionResponse = new ActionResponse();

        actionResponse.setId( action.getId() );
        actionResponse.setCode( action.getCode() );
        actionResponse.setName( action.getName() );
        actionResponse.setCreatedAt( action.getCreatedAt() );
        actionResponse.setCreatedBy( action.getCreatedBy() );
        actionResponse.setUpdatedAt( action.getUpdatedAt() );
        actionResponse.setUpdatedBy( action.getUpdatedBy() );
        actionResponse.setDeletedAt( action.getDeletedAt() );
        actionResponse.setDeletedBy( action.getDeletedBy() );

        return actionResponse;
    }

    @Override
    public void updateAction(Action action, UpdateActionRequest request) {
        if ( request == null ) {
            return;
        }

        action.setName( request.getName() );
    }
}
