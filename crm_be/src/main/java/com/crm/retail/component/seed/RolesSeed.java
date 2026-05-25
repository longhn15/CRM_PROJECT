package com.crm.retail.component.seed;

import java.util.List;

import org.springframework.stereotype.Component;

import com.crm.retail.modules.iam.constant.RoleStatus;
import com.crm.retail.modules.iam.entity.Permission;
import com.crm.retail.modules.iam.entity.Role;
import com.crm.retail.modules.iam.entity.RolePermission;
import com.crm.retail.modules.iam.repository.PermissionRepository;
import com.crm.retail.modules.iam.repository.RolePermissionRepository;
import com.crm.retail.modules.iam.repository.RoleRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class RolesSeed {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final RolePermissionRepository rolePermissionRepository;

    public void seed() {
        Role adminRole = createRoleIfNotExist("SYSTEM_ADMIN", "Quản trị viên hệ thống", "Toàn quyền truy cập và cấu hình hệ thống.");
        Role managerRole = createRoleIfNotExist("SALES_MANAGER", "Quản lý kinh doanh", "Xem báo cáo, quản lý nhân viên cấp dưới.");

        if (adminRole != null) {
            List<Permission> allPermissions = permissionRepository.findAll();
            for (Permission permission : allPermissions) {
                assignPermissionToRole(adminRole, permission);
            }
        }

        if (managerRole != null) {
            assignPermissionToRoleByCode(managerRole, "USER:READ");
            assignPermissionToRoleByCode(managerRole, "USER:UPDATE");
            assignPermissionToRoleByCode(managerRole, "ROLE:READ");
            assignPermissionToRoleByCode(managerRole, "CUSTOMER:READ");
            assignPermissionToRoleByCode(managerRole, "CUSTOMER:CREATE");
            assignPermissionToRoleByCode(managerRole, "CUSTOMER:UPDATE");
            assignPermissionToRoleByCode(managerRole, "CUSTOMER:DELETE");
            assignPermissionToRoleByCode(managerRole, "ORDER:READ");
            assignPermissionToRoleByCode(managerRole, "ORDER:CREATE");
            assignPermissionToRoleByCode(managerRole, "ORDER:UPDATE");
            assignPermissionToRoleByCode(managerRole, "ORDER:DELETE");
            assignPermissionToRoleByCode(managerRole, "DASHBOARD:READ");
        }
    }

    private void assignPermissionToRoleByCode(Role role, String permissionCode) {
        permissionRepository.findByCode(permissionCode).ifPresent(permission -> assignPermissionToRole(role, permission));
    }

    private void assignPermissionToRole(Role role, Permission permission) {
        if (!rolePermissionRepository.existsByRoleIdAndPermissionId(role.getId(), permission.getId())) {
            RolePermission rolePermission = new RolePermission();
            rolePermission.setRole(role);
            rolePermission.setPermission(permission);
            rolePermission.setCreatedBy("SYSTEM");
            rolePermissionRepository.save(rolePermission);
        }
    }

    private Role createRoleIfNotExist(String code, String name, String description) {
        return roleRepository.findByCode(code).orElseGet(() -> {
            Role role = Role.builder()
                    .code(code)
                    .name(name)
                    .description(description)
                    .status(RoleStatus.ACTIVE)
                    .createdBy("SYSTEM")
                    .build();
            return roleRepository.save(role);
        });
    }
}
