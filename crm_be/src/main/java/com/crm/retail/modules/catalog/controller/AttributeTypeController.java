package com.crm.retail.modules.catalog.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.catalog.dto.response.AttributeTypeResponse;
import com.crm.retail.modules.catalog.service.AttributeTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/catalog/attribute-types")
@RequiredArgsConstructor
public class AttributeTypeController {

    private final AttributeTypeService attributeTypeService;

    @GetMapping
    @PreAuthorize("hasAuthority('PRODUCT:READ')")
    public ApiSuccessResponse<List<AttributeTypeResponse>> getAllAttributeTypes() {
        List<AttributeTypeResponse> response = attributeTypeService.getAllAttributeTypes();
        return ApiSuccessResponse.of(response);
    }
}
