package com.crm.retail.component.seed;

import org.springframework.stereotype.Component;

import com.crm.retail.modules.iam.constant.PermissionScope;
import com.crm.retail.modules.iam.entity.Action;
import com.crm.retail.modules.iam.entity.Permission;
import com.crm.retail.modules.iam.entity.Resource;
import com.crm.retail.modules.iam.repository.ActionRepository;
import com.crm.retail.modules.iam.repository.PermissionRepository;
import com.crm.retail.modules.iam.repository.ResourceRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class PermissionsSeed {

    private final PermissionRepository permissionRepository;
    private final ResourceRepository resourceRepository;
    private final ActionRepository actionRepository;

    public void seed() {
        String[] resources = {"AUTH", "USER", "DEPARTMENT", "CUSTOMER", "ROLE", "PERMISSION", "MODULE", "RESOURCE", "ACTION", "USER_ROLE", "USER_PERMISSION", "CATEGORY", "UNIT", "BRAND", "PRODUCT", "PROMOTION", "ORDER", "MEDIA", "DASHBOARD"};
        String[] actions = {"CREATE", "READ", "UPDATE", "DELETE", "RESTORE", "APPROVE", "ASSIGN"};

        for (String resource : resources) {
            for (String action : actions) {
                String code = resource + ":" + action;
                createPermissionIfNotExist(code, resource + " " + action, resource, action);
            }
        }
    }

    private Permission createPermissionIfNotExist(String code, String name, String resourceCode, String actionCode) {
        return permissionRepository.findByCode(code).orElseGet(() -> {
            Resource resource = resourceRepository.findByCode(resourceCode)
                    .orElseThrow(() -> new RuntimeException("Resource not found: " + resourceCode));
            Action action = actionRepository.findByCode(actionCode)
                    .orElseThrow(() -> new RuntimeException("Action not found: " + actionCode));
            Permission permission = Permission.builder()
                    .code(code)
                    .name(name)
                    .resource(resource)
                    .action(action)
                    .scope(PermissionScope.ALL)
                    .createdBy("SYSTEM")
                    .build();
            return permissionRepository.save(permission);
        });
    }
}
