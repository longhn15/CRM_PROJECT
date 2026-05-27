package com.crm.retail.modules.catalog.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.catalog.dto.request.AttributeTypeRequest;
import com.crm.retail.modules.catalog.dto.request.AttributeTypeSearchRequest;
import com.crm.retail.modules.catalog.dto.response.AttributeTypeResponse;
import com.crm.retail.modules.catalog.service.AttributeTypeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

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

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('PRODUCT:READ')")
    public ApiSuccessResponse<Page<AttributeTypeResponse>> searchAttributeTypes(AttributeTypeSearchRequest request) {
        Page<AttributeTypeResponse> response = attributeTypeService.searchAttributeTypes(request);
        return ApiSuccessResponse.of(response);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('PRODUCT:CREATE')")
    public ApiSuccessResponse<AttributeTypeResponse> createAttributeType(@Valid @RequestBody AttributeTypeRequest request) {
        AttributeTypeResponse response = attributeTypeService.createAttributeType(request);
        return ApiSuccessResponse.of(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('PRODUCT:UPDATE')")
    public ApiSuccessResponse<AttributeTypeResponse> updateAttributeType(
            @PathVariable String id,
            @Valid @RequestBody AttributeTypeRequest request) {
        AttributeTypeResponse response = attributeTypeService.updateAttributeType(id, request);
        return ApiSuccessResponse.of(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('PRODUCT:DELETE')")
    public ApiSuccessResponse<Void> deleteAttributeType(@PathVariable String id) {
        attributeTypeService.deleteAttributeType(id);
        return ApiSuccessResponse.of(null);
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('PRODUCT:RESTORE')")
    public ApiSuccessResponse<AttributeTypeResponse> restoreAttributeType(@PathVariable String id) {
        AttributeTypeResponse response = attributeTypeService.restoreAttributeType(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục loại thuộc tính thành công");
    }
}
