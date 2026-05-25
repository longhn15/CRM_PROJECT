package com.crm.retail.component.seed;

import org.springframework.stereotype.Component;

import com.crm.retail.modules.iam.entity.Action;
import com.crm.retail.modules.iam.entity.Module;
import com.crm.retail.modules.iam.entity.Resource;
import com.crm.retail.modules.iam.repository.ActionRepository;
import com.crm.retail.modules.iam.repository.ModuleRepository;
import com.crm.retail.modules.iam.repository.ResourceRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class ModulesResourcesActionsSeed {

    private final ModuleRepository moduleRepository;
    private final ResourceRepository resourceRepository;
    private final ActionRepository actionRepository;

    public void seed() {
        initModules();
        initActions();
        initResources();
    }

    private void initModules() {
        createModuleIfNotExist("USER", "User Management", "Quản lý người dùng và hồ sơ.");
        createModuleIfNotExist("IAM", "Identity & Access Management", "Quản lý phân quyền, vai trò, tài nguyên.");
        createModuleIfNotExist("AUTH", "Authentication", "Quản lý xác thực và bảo mật.");
        createModuleIfNotExist("CATALOG", "Catelog Management", "Quản lý danh mục, sản phẩm, và kho hàng.");
        createModuleIfNotExist("ORDER", "Order Management", "Quản lý đơn hàng và trạng thái thanh toán.");
        createModuleIfNotExist("MEDIA", "Media Management", "Quản lý tải lên và tệp media.");
        createModuleIfNotExist("DASHBOARD", "Dashboard", "Quản lý số liệu tổng quan và báo cáo.");
    }

    private void initActions() {
        createActionIfNotExist("CREATE", "Create");
        createActionIfNotExist("READ", "Read");
        createActionIfNotExist("UPDATE", "Update");
        createActionIfNotExist("DELETE", "Delete");
        createActionIfNotExist("RESTORE", "Restore");
        createActionIfNotExist("APPROVE", "Approve");
        createActionIfNotExist("ASSIGN", "Assign");
    }

    private void initResources() {
        createResourceIfNotExist("AUTH", "Xác thực", "AUTH");
        createResourceIfNotExist("USER", "Người dùng", "USER");
        createResourceIfNotExist("DEPARTMENT", "Phòng ban", "USER");
        createResourceIfNotExist("CUSTOMER", "Khách hàng", "USER");

        createResourceIfNotExist("ROLE", "Vai trò", "IAM");
        createResourceIfNotExist("PERMISSION", "Quyền hạn", "IAM");
        createResourceIfNotExist("MODULE", "Module", "IAM");
        createResourceIfNotExist("RESOURCE", "Tài nguyên", "IAM");
        createResourceIfNotExist("ACTION", "Hành động", "IAM");
        createResourceIfNotExist("USER_ROLE", "Gán Vai trò", "IAM");
        createResourceIfNotExist("USER_PERMISSION", "Override Quyền", "IAM");

        createResourceIfNotExist("CATEGORY", "Danh mục", "CATALOG");
        createResourceIfNotExist("UNIT", "Đơn vị tính", "CATALOG");
        createResourceIfNotExist("BRAND", "Thương hiệu", "CATALOG");
        createResourceIfNotExist("PRODUCT", "Sản phẩm", "CATALOG");
        createResourceIfNotExist("PROMOTION", "Khuyến mãi", "CATALOG");
        createResourceIfNotExist("ORDER", "Đơn hàng", "ORDER");
        createResourceIfNotExist("MEDIA", "Tệp media", "MEDIA");
        createResourceIfNotExist("DASHBOARD", "Dashboard", "DASHBOARD");
    }

    private Module createModuleIfNotExist(String code, String name, String desc) {
        return moduleRepository.findByCode(code).orElseGet(() -> {
            Module module = Module.builder().code(code).name(name).description(desc).createdBy("SYSTEM").build();
            return moduleRepository.save(module);
        });
    }

    private Action createActionIfNotExist(String code, String name) {
        return actionRepository.findByCode(code).orElseGet(() -> {
            Action action = Action.builder().code(code).name(name).createdBy("SYSTEM").build();
            return actionRepository.save(action);
        });
    }

    private Resource createResourceIfNotExist(String code, String name, String moduleCode) {
        return resourceRepository.findByCode(code).orElseGet(() -> {
            Module module = moduleRepository.findByCode(moduleCode)
                    .orElseThrow(() -> new RuntimeException("Module not found: " + moduleCode));
            Resource resource = Resource.builder().code(code).name(name).module(module).createdBy("SYSTEM").build();
            return resourceRepository.save(resource);
        });
    }
}
