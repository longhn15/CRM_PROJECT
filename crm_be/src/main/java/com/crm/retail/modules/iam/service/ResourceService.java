package com.crm.retail.modules.iam.service;

import com.crm.retail.modules.iam.dto.request.CreateResourceRequest;
import com.crm.retail.modules.iam.dto.request.UpdateResourceRequest;
import com.crm.retail.modules.iam.dto.response.CountsResponse;
import com.crm.retail.modules.iam.dto.response.ResourceResponse;

import java.util.List;

public interface ResourceService {
    ResourceResponse createResource(CreateResourceRequest request);

    ResourceResponse updateResource(String id, UpdateResourceRequest request);

    ResourceResponse getResourceById(String id);

    List<ResourceResponse> getAllResources();

    List<ResourceResponse> getResourcesByModule(String moduleId);

    org.springframework.data.domain.Page<ResourceResponse> searchResources(com.crm.retail.modules.iam.dto.request.ResourceSearchRequest request);

    void softDeleteResource(String id);

    ResourceResponse restoreResource(String id);

    CountsResponse getResourceCounts();
}
