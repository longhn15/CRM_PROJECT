package com.crm.retail.modules.iam.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.iam.dto.request.CreateModuleRequest;
import com.crm.retail.modules.iam.dto.request.UpdateModuleRequest;
import com.crm.retail.modules.iam.dto.response.CountsResponse;
import com.crm.retail.modules.iam.dto.response.ModuleResponse;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;
import com.crm.retail.modules.iam.dto.response.ResourceResponse;
import com.crm.retail.modules.iam.service.ModuleService;
import com.crm.retail.modules.iam.service.PermissionService;
import com.crm.retail.modules.iam.service.ResourceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
// import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/modules")
@RequiredArgsConstructor
public class ModuleController {

    private final ModuleService moduleService;
    private final PermissionService permissionService;
    private final ResourceService resourceService;

    @PostMapping
    @PreAuthorize("hasAuthority('MODULE:CREATE')")
    public ApiSuccessResponse<ModuleResponse> createModule(@Valid @RequestBody CreateModuleRequest request) {
        ModuleResponse response = moduleService.createModule(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo module thành công");
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('MODULE:UPDATE')")
    public ApiSuccessResponse<ModuleResponse> updateModule(@PathVariable String id, @Valid @RequestBody UpdateModuleRequest request) {
        ModuleResponse response = moduleService.updateModule(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật module thành công");
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('MODULE:READ')")
    public ApiSuccessResponse<ModuleResponse> getModuleById(@PathVariable String id) {
        return ApiSuccessResponse.of(moduleService.getModuleById(id));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('MODULE:READ')")
    public ApiSuccessResponse<Page<ModuleResponse>> searchModules(com.crm.retail.modules.iam.dto.request.ModuleSearchRequest request) {
        return ApiSuccessResponse.of(moduleService.searchModules(request));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('MODULE:READ')")
    public ApiSuccessResponse<java.util.List<ModuleResponse>> getAllModules() {
        return ApiSuccessResponse.of(moduleService.getAllModules());
    }

    @GetMapping("/counts")
    @PreAuthorize("hasAuthority('MODULE:READ')")
    public ApiSuccessResponse<CountsResponse> getModuleCounts() {
        return ApiSuccessResponse.of(moduleService.getModuleCounts());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('MODULE:DELETE')")
    public ApiSuccessResponse<Void> deleteModule(@PathVariable String id) {
        moduleService.softDeleteModule(id);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Xóa module thành công");
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('MODULE:RESTORE')")
    public ApiSuccessResponse<ModuleResponse> restoreModule(@PathVariable String id) {
        ModuleResponse response = moduleService.restoreModule(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục module thành công");
    }

    @GetMapping("/{id}/permissions")
    @PreAuthorize("hasAuthority('PERMISSION:READ')")
    public ApiSuccessResponse<List<PermissionResponse>> getPermissionsByModule(@PathVariable String id) {
        return ApiSuccessResponse.of(permissionService.getPermissionsByModule(id));
    }

    @GetMapping("/{id}/resources")
    @PreAuthorize("hasAuthority('RESOURCE:READ')")
    public ApiSuccessResponse<List<ResourceResponse>> getResourcesByModule(@PathVariable String id) {
        return ApiSuccessResponse.of(resourceService.getResourcesByModule(id));
    }
}
