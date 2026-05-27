package com.crm.retail.component.seeder;

import java.util.List;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.crm.retail.modules.iam.constant.RoleStatus;
import com.crm.retail.modules.iam.entity.Permission;
import com.crm.retail.modules.iam.entity.Role;
import com.crm.retail.modules.iam.entity.RolePermission;
import com.crm.retail.modules.iam.repository.PermissionRepository;
import com.crm.retail.modules.iam.repository.RolePermissionRepository;
import com.crm.retail.modules.iam.repository.RoleRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class RoleSeeder {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final RolePermissionRepository rolePermissionRepository;

    @Transactional
    public void seed() {
        initRoles();
    }

    private void initRoles() {
        Role adminRole = createRoleIfNotExist("SYSTEM_ADMIN", "Quản trị viên hệ thống", "Toàn quyền truy cập và cấu hình hệ thống.");
        Role managerRole = createRoleIfNotExist("SALES_MANAGER", "Quản lý kinh doanh", "Xem báo cáo, quản lý nhân viên cấp dưới.");

        // Assign all permissions to SYSTEM_ADMIN
        if (adminRole != null) {
            List<Permission> allPermissions = permissionRepository.findAll();
            for (Permission p : allPermissions) {
                assignPermissionToRole(adminRole, p);
            }
        }

        // Assign some permissions to SALES_MANAGER
        if (managerRole != null) {
            assignPermissionToRoleByCode(managerRole, "USER:READ");
            assignPermissionToRoleByCode(managerRole, "USER:UPDATE");
            assignPermissionToRoleByCode(managerRole, "ROLE:READ");
            assignPermissionToRoleByCode(managerRole, "CUSTOMER:READ");
            assignPermissionToRoleByCode(managerRole, "CUSTOMER:CREATE");
            assignPermissionToRoleByCode(managerRole, "CUSTOMER:UPDATE");
            assignPermissionToRoleByCode(managerRole, "CUSTOMER:DELETE");
        }
    }

    private void assignPermissionToRoleByCode(Role role, String permissionCode) {
        permissionRepository.findByCode(permissionCode).ifPresent(p -> assignPermissionToRole(role, p));
    }

    private void assignPermissionToRole(Role role, Permission permission) {
        if (!rolePermissionRepository.existsByRoleIdAndPermissionId(role.getId(), permission.getId())) {
            RolePermission rp = new RolePermission();
            rp.setRole(role);
            rp.setPermission(permission);
            rp.setCreatedBy("SYSTEM");
            rolePermissionRepository.save(rp);
        }
    }

    private Role createRoleIfNotExist(String code, String name, String description) {
        return roleRepository.findByCode(code).orElseGet(() -> {
            Role role = Role.builder()
                    .code(code).name(name).description(description).status(RoleStatus.ACTIVE).createdBy("SYSTEM").build();
            log.info("Role {} created successfully.", code);
            return roleRepository.save(role);
        });
    }
}
