package com.crm.retail.modules.catalog.mapper;

import com.crm.retail.modules.catalog.dto.response.AttributeTypeResponse;
import com.crm.retail.modules.catalog.entity.AttributeType;
import org.springframework.stereotype.Component;

@Component
public class AttributeTypeMapper {

    public AttributeTypeResponse toResponse(AttributeType entity) {
        if (entity == null) {
            return null;
        }

        return AttributeTypeResponse.builder()
                .id(entity.getId())
                .name(entity.getName())
                .code(entity.getCode())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
