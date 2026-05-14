package com.crm.retail.modules.iam.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.iam.dto.request.CreateResourceRequest;
import com.crm.retail.modules.iam.dto.request.UpdateResourceRequest;
import com.crm.retail.modules.iam.dto.response.ResourceResponse;
import com.crm.retail.modules.iam.service.ResourceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Page;


import java.util.List;

@RestController
@RequestMapping("/api/v1/resources")
@RequiredArgsConstructor
public class ResourceController {

    private final ResourceService resourceService;

    @PostMapping
    @PreAuthorize("hasAuthority('RESOURCE:CREATE')")
    public ApiSuccessResponse<ResourceResponse> createResource(@Valid @RequestBody CreateResourceRequest request) {
        ResourceResponse response = resourceService.createResource(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo resource thành công");
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('RESOURCE:UPDATE')")
    public ApiSuccessResponse<ResourceResponse> updateResource(@PathVariable String id,
            @Valid @RequestBody UpdateResourceRequest request) {
        ResourceResponse response = resourceService.updateResource(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật resource thành công");
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('RESOURCE:READ')")
    public ApiSuccessResponse<ResourceResponse> getResourceById(@PathVariable String id) {
        return ApiSuccessResponse.of(resourceService.getResourceById(id));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('RESOURCE:READ')")
    public ApiSuccessResponse<Page<ResourceResponse>> searchResources(com.crm.retail.modules.iam.dto.request.ResourceSearchRequest request) {
        return ApiSuccessResponse.of(resourceService.searchResources(request));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('RESOURCE_READ')")
    public ApiSuccessResponse<List<ResourceResponse>> getAllResources() {
        return ApiSuccessResponse.of(resourceService.getAllResources());
    }

    @GetMapping("/counts")
    @PreAuthorize("hasAnyAuthority('RESOURCE:READ', 'RESOURCE_READ')")
    public ApiSuccessResponse<com.crm.retail.modules.iam.dto.response.CountsResponse> getResourceCounts() {
        return ApiSuccessResponse.of(resourceService.getResourceCounts());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('RESOURCE:DELETE')")
    public ApiSuccessResponse<Void> deleteResource(@PathVariable String id) {
        resourceService.softDeleteResource(id);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Xóa resource thành công");
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('RESOURCE:RESTORE')")
    public ApiSuccessResponse<ResourceResponse> restoreResource(@PathVariable String id) {
        ResourceResponse response = resourceService.restoreResource(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục resource thành công");
    }

}

    