package com.crm.retail.component.seeder;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.crm.retail.modules.iam.constant.PermissionScope;
import com.crm.retail.modules.iam.entity.Action;
import com.crm.retail.modules.iam.entity.Permission;
import com.crm.retail.modules.iam.entity.Resource;
import com.crm.retail.modules.iam.repository.ActionRepository;
import com.crm.retail.modules.iam.repository.PermissionRepository;
import com.crm.retail.modules.iam.repository.ResourceRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class PermissionSeeder {

    private final PermissionRepository permissionRepository;
    private final ResourceRepository resourceRepository;
    private final ActionRepository actionRepository;

    @Transactional
    public void seed() {
        initPermissions();
    }

    private void initPermissions() {
        // Core permissions
        String[] resources = {
            "AUTH", "USER", "DEPARTMENT", "CUSTOMER", "ROLE", "PERMISSION", "MODULE", "RESOURCE",
            "ACTION", "USER_ROLE", "USER_PERMISSION", "CATEGORY", "UNIT", "BRAND", "PRODUCT",
            "STORE", "SUPPLIER", "PURCHASE_ORDER", "GOODS_RECEIPT", "INVENTORY", "STOCK_CARD"
        };
        String[] actions = {"CREATE", "READ", "UPDATE", "DELETE", "RESTORE", "APPROVE", "ASSIGN", "RECEIVE", "CANCEL"};

        for (String res : resources) {
            for (String act : actions) {
                String code = res + ":" + act;
                createPermissionIfNotExist(code, res + " " + act, res, act);
            }
        }
    }

    private Permission createPermissionIfNotExist(String code, String name, String resourceCode, String actionCode) {
        return permissionRepository.findByCode(code).orElseGet(() -> {
            Resource r = resourceRepository.findByCode(resourceCode)
                    .orElseThrow(() -> new RuntimeException("Resource not found: " + resourceCode));
            Action a = actionRepository.findByCode(actionCode)
                    .orElseThrow(() -> new RuntimeException("Action not found: " + actionCode));
            Permission p = Permission.builder()
                    .code(code).name(name).resource(r).action(a).scope(PermissionScope.ALL)
                    .createdBy("SYSTEM").build();
            return permissionRepository.save(p);
        });
    }
}
