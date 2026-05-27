package com.crm.retail.modules.catalog.service;

import com.crm.retail.modules.catalog.dto.request.AttributeTypeRequest;
import com.crm.retail.modules.catalog.dto.request.AttributeTypeSearchRequest;
import com.crm.retail.modules.catalog.dto.response.AttributeTypeResponse;
import org.springframework.data.domain.Page;
import java.util.List;

public interface AttributeTypeService {
    List<AttributeTypeResponse> getAllAttributeTypes();
    Page<AttributeTypeResponse> searchAttributeTypes(AttributeTypeSearchRequest request);
    AttributeTypeResponse createAttributeType(AttributeTypeRequest request);
    AttributeTypeResponse updateAttributeType(String id, AttributeTypeRequest request);
    void deleteAttributeType(String id);
    AttributeTypeResponse restoreAttributeType(String id);
}
