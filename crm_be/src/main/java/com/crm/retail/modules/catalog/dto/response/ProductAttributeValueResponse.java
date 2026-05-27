package com.crm.retail.modules.catalog.dto.response;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class ProductAttributeValueResponse {
    private String id;
    private String attributeTypeId;
    private String attributeTypeName;
    private String value;
}
