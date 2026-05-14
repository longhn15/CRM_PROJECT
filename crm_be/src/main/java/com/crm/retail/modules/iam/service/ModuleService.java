package com.crm.retail.modules.iam.service;

import com.crm.retail.modules.iam.dto.request.CreateModuleRequest;
import com.crm.retail.modules.iam.dto.request.UpdateModuleRequest;
import com.crm.retail.modules.iam.dto.response.CountsResponse;
import com.crm.retail.modules.iam.dto.response.ModuleResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface ModuleService {
    ModuleResponse createModule(CreateModuleRequest request);
    ModuleResponse updateModule(String id, UpdateModuleRequest request);
    ModuleResponse getModuleById(String id);
    List<ModuleResponse> getAllModules();
    Page<ModuleResponse> searchModules(com.crm.retail.modules.iam.dto.request.ModuleSearchRequest request);
    void softDeleteModule(String id);
    ModuleResponse restoreModule(String id);
    CountsResponse getModuleCounts();
}
