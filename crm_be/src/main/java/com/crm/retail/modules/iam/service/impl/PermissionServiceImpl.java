package com.crm.retail.modules.iam.service.impl;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.iam.dto.request.CreatePermissionRequest;
import com.crm.retail.modules.iam.dto.request.UpdatePermissionRequest;
import com.crm.retail.modules.iam.dto.response.PermissionMatrixResponse;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;
import com.crm.retail.modules.iam.entity.Action;
import com.crm.retail.modules.iam.entity.Module;
import com.crm.retail.modules.iam.entity.Permission;
import com.crm.retail.modules.iam.entity.Resource;
import com.crm.retail.modules.iam.mapper.PermissionMapper;
import com.crm.retail.modules.iam.repository.ActionRepository;
import com.crm.retail.modules.iam.repository.ModuleRepository;
import com.crm.retail.modules.iam.repository.PermissionRepository;
import com.crm.retail.modules.iam.repository.ResourceRepository;
import com.crm.retail.modules.iam.service.PermissionService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class PermissionServiceImpl implements PermissionService {

    private final PermissionRepository permissionRepository;
    private final ResourceRepository resourceRepository;
    private final ActionRepository actionRepository;
    private final PermissionMapper permissionMapper;
    private final ModuleRepository moduleRepository;

    @Override
    @Transactional
    public PermissionResponse createPermission(CreatePermissionRequest request) {
        if (permissionRepository.existsByCode(request.getCode())) {
            throw new AppException(ErrorCode.PERMISSION_CODE_DUPLICATED);
        }

        Resource resource = resourceRepository.findById(request.getResourceId())
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));
        if (resource.getDeletedAt() != null) {
            throw new AppException(ErrorCode.RESOURCE_ALREADY_DELETED);
        }

        Action action = actionRepository.findById(request.getActionId())
                .orElseThrow(() -> new AppException(ErrorCode.ACTION_NOT_FOUND));
        if (action.getDeletedAt() != null) {
            throw new AppException(ErrorCode.ACTION_ALREADY_DELETED);
        }

        Permission permission = permissionMapper.toEntity(request);
        permission.setResource(resource);
        permission.setAction(action);
        permission.setCreatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        permission.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        
        permission = permissionRepository.saveAndFlush(permission);
        return permissionMapper.toResponse(permission);
    }

    @Override
    @Transactional
    public PermissionResponse updatePermission(String id, UpdatePermissionRequest request) {
        Permission permission = permissionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PERMISSION_NOT_FOUND));

        if (permission.getDeletedAt() != null) {
            throw new AppException(ErrorCode.PERMISSION_ALREADY_DELETED);
        }

        Resource resource = resourceRepository.findById(request.getResourceId())
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));
        if (resource.getDeletedAt() != null) {
            throw new AppException(ErrorCode.RESOURCE_ALREADY_DELETED);
        }

        Action action = actionRepository.findById(request.getActionId())
                .orElseThrow(() -> new AppException(ErrorCode.ACTION_NOT_FOUND));
        if (action.getDeletedAt() != null) {
            throw new AppException(ErrorCode.ACTION_ALREADY_DELETED);
        }

        permissionMapper.updatePermission(permission, request);
        permission.setResource(resource);
        permission.setAction(action);
        permission.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        
        permission = permissionRepository.saveAndFlush(permission);
        return permissionMapper.toResponse(permission);
    }

    @Override
    @Transactional(readOnly = true)
    public PermissionResponse getPermissionById(String id) {
        Permission permission = permissionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PERMISSION_NOT_FOUND));

        return permissionMapper.toResponse(permission);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PermissionResponse> getAllPermissions() {
        return permissionRepository.findAllByDeletedAtIsNull().stream()
                .map(permissionMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<PermissionResponse> getAllPermissions(Pageable pageable, String search) {
        String searchTerm = search != null && !search.isEmpty() ? search : "";
        Page<Permission> page = permissionRepository.findAllWithSearch(searchTerm, pageable);
        return page.map(permissionMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PermissionResponse> getPermissionsByModule(String moduleId) {
        if (moduleId == null || !moduleRepository.existsById(moduleId)) {
            throw new AppException(ErrorCode.MODULE_NOT_FOUND);
        }    
        return permissionRepository.findAllByResourceModuleIdAndDeletedAtIsNull(moduleId).stream()
                .map(permissionMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public void softDeletePermission(String id) {
        Permission permission = permissionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PERMISSION_NOT_FOUND));

        if (permission.getDeletedAt() != null) {
            throw new AppException(ErrorCode.PERMISSION_ALREADY_DELETED);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        String prefix = "__deleted__" + timestamp + "__";

        permission.setCode(prefix + permission.getCode());
        permission.setName(prefix + permission.getName());
        permission.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        permission.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        permission.setDeletedBy(currentUserId);
        permission.setUpdatedBy(currentUserId);

        permissionRepository.save(permission);
    }

    @Override
    @Transactional
    public PermissionResponse restorePermission(String id) {
        Permission permission = permissionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PERMISSION_NOT_FOUND));

        if (permission.getDeletedAt() == null) {
            throw new AppException(ErrorCode.PERMISSION_NOT_DELETED);
        }

        String originalCode = StringUtil.removeDeletedPrefix(permission.getCode());
        String originalName = StringUtil.removeDeletedPrefix(permission.getName());

        if (permissionRepository.existsByCode(originalCode)) {
            throw new AppException(ErrorCode.PERMISSION_CODE_DUPLICATED);
        }

        permission.setCode(originalCode);
        permission.setName(originalName);
        permission.setDeletedAt(null);
        permission.setDeletedBy(null);
        
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        permission.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        permission.setUpdatedBy(currentUserId);

        permission = permissionRepository.save(permission);
        return permissionMapper.toResponse(permission);
    }

    /**
     * Lấy cấu trúc phân cấp quyền
     * Module → Resource → Action → Permission
     */
    @Override
    @Transactional(readOnly = true)
    public List<PermissionMatrixResponse> getPermissionMatrix() {
        List<Module> modules = moduleRepository.findAllByDeletedAtIsNull();
        List<Action> actions = actionRepository.findAllByDeletedAtIsNull();
        List<Resource> resources = resourceRepository.findAllByDeletedAtIsNull();
        List<Permission> permissions = permissionRepository.findAllByDeletedAtIsNull();

        Map<String, Permission> permissionMap = permissions.stream()
                .collect(Collectors.toMap(
                        perm -> perm.getResource().getId() + ":" + perm.getAction().getId(),
                        perm -> perm
                ));

        return modules.stream().map(module -> {
            List<PermissionMatrixResponse.ResourceWithPermissions> resourceModels = resources.stream()
                    .filter(resource -> resource.getModule() != null)
                    .filter(resource -> resource.getModule().getId().equals(module.getId()))
                    .map(resource -> {
                        List<PermissionMatrixResponse.ActionWithPermission> actionModels = actions.stream()
                                .map(action -> {
                                    Permission permission = permissionMap.get(resource.getId() + ":" + action.getId());

                                    return PermissionMatrixResponse.ActionWithPermission.builder()
                                            .actionId(action.getId())
                                            .actionName(action.getName())
                                            .actionCode(action.getCode())
                                            .permissionId(permission != null ? permission.getId() : null)
                                            .permissionCode(permission != null ? permission.getCode() : null)
                                            .permissionName(permission != null ? permission.getName() : null)
                                            .description(permission != null ? permission.getDescription() : null)
                                            .build();
                                })
                                .collect(Collectors.toList());

                        return PermissionMatrixResponse.ResourceWithPermissions.builder()
                                .resourceId(resource.getId())
                                .resourceName(resource.getName())
                                .resourceCode(resource.getCode())
                                .actions(actionModels)
                                .build();
                    })
                    .collect(Collectors.toList());

            return PermissionMatrixResponse.builder()
                    .moduleId(module.getId())
                    .moduleName(module.getName())
                    .moduleCode(module.getCode())
                    .moduleDescription(module.getDescription())
                    .resources(resourceModels)
                    .build();
        }).collect(Collectors.toList());
    }
}
