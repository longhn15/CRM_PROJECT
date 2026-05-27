package com.crm.retail.modules.catalog.service;

import com.crm.retail.modules.catalog.dto.response.AttributeTypeResponse;
import java.util.List;

public interface AttributeTypeService {
    List<AttributeTypeResponse> getAllAttributeTypes();
}
