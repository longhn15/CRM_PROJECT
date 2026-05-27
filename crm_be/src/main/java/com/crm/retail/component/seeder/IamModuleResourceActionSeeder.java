package com.crm.retail.component.seeder;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.crm.retail.modules.iam.entity.Action;
import com.crm.retail.modules.iam.entity.Module;
import com.crm.retail.modules.iam.entity.Resource;
import com.crm.retail.modules.iam.repository.ActionRepository;
import com.crm.retail.modules.iam.repository.ModuleRepository;
import com.crm.retail.modules.iam.repository.ResourceRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class IamModuleResourceActionSeeder {

    private final ModuleRepository moduleRepository;
    private final ResourceRepository resourceRepository;
    private final ActionRepository actionRepository;

    @Transactional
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
        createModuleIfNotExist("STORE", "Store Management", "Quản lý cửa hàng và chi nhánh.");
        createModuleIfNotExist("PROCUREMENT", "Procurement Management", "Quản lý mua hàng, nhà cung cấp.");
        createModuleIfNotExist("WAREHOUSE", "Warehouse Management", "Quản lý kho hàng, nhập kho và tồn kho.");
    }

    private void initActions() {
        createActionIfNotExist("CREATE", "Create");
        createActionIfNotExist("READ", "Read");
        createActionIfNotExist("UPDATE", "Update");
        createActionIfNotExist("DELETE", "Delete");
        createActionIfNotExist("RESTORE", "Restore");
        createActionIfNotExist("APPROVE", "Approve");
        createActionIfNotExist("ASSIGN", "Assign");
        createActionIfNotExist("RECEIVE", "Receive");
        createActionIfNotExist("CANCEL", "Cancel");
    }

    private void initResources() {
        // AUTH module resources
        createResourceIfNotExist("AUTH", "Xác thực", "AUTH");

        // USER module resources
        createResourceIfNotExist("USER", "Người dùng", "USER");
        createResourceIfNotExist("DEPARTMENT", "Phòng ban", "USER");
        createResourceIfNotExist("CUSTOMER", "Khách hàng", "USER");

        // IAM module resources
        createResourceIfNotExist("ROLE", "Vai trò", "IAM");
        createResourceIfNotExist("PERMISSION", "Quyền hạn", "IAM");
        createResourceIfNotExist("MODULE", "Module", "IAM");
        createResourceIfNotExist("RESOURCE", "Tài nguyên", "IAM");
        createResourceIfNotExist("ACTION", "Hành động", "IAM");
        createResourceIfNotExist("USER_ROLE", "Gán Vai trò", "IAM");
        createResourceIfNotExist("USER_PERMISSION", "Override Quyền", "IAM");

        // CATELOG module resources
        createResourceIfNotExist("CATEGORY", "Danh mục", "CATALOG");
        createResourceIfNotExist("UNIT", "Đơn vị tính", "CATALOG");
        createResourceIfNotExist("BRAND", "Thương hiệu", "CATALOG");
        createResourceIfNotExist("PRODUCT", "Sản phẩm", "CATALOG");

        // STORE module resources
        createResourceIfNotExist("STORE", "Cửa hàng", "STORE");

        // PROCUREMENT module resources
        createResourceIfNotExist("SUPPLIER", "Nhà cung cấp", "PROCUREMENT");
        createResourceIfNotExist("PURCHASE_ORDER", "Đơn đặt hàng", "PROCUREMENT");

        // WAREHOUSE module resources
        createResourceIfNotExist("GOODS_RECEIPT", "Phiếu nhập kho", "WAREHOUSE");
        createResourceIfNotExist("INVENTORY", "Báo cáo tồn kho", "WAREHOUSE");
        createResourceIfNotExist("STOCK_CARD", "Sổ kho / Thẻ kho", "WAREHOUSE");
    }

    private Module createModuleIfNotExist(String code, String name, String desc) {
        return moduleRepository.findByCode(code).orElseGet(() -> {
            Module m = Module.builder().code(code).name(name).description(desc).createdBy("SYSTEM").build();
            return moduleRepository.save(m);
        });
    }

    private Action createActionIfNotExist(String code, String name) {
        return actionRepository.findByCode(code).orElseGet(() -> {
            Action a = Action.builder().code(code).name(name).createdBy("SYSTEM").build();
            return actionRepository.save(a);
        });
    }

    private Resource createResourceIfNotExist(String code, String name, String moduleCode) {
        return resourceRepository.findByCode(code).orElseGet(() -> {
            Module m = moduleRepository.findByCode(moduleCode)
                    .orElseThrow(() -> new RuntimeException("Module not found: " + moduleCode));
            Resource r = Resource.builder().code(code).name(name).module(m).createdBy("SYSTEM").build();
            return resourceRepository.save(r);
        });
    }
}
