package com.crm.retail.component;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.crm.retail.modules.iam.constant.PermissionScope;
import com.crm.retail.modules.iam.constant.RoleStatus;
import com.crm.retail.modules.iam.entity.Action;
import com.crm.retail.modules.iam.entity.Module;
import com.crm.retail.modules.iam.entity.Permission;
import com.crm.retail.modules.iam.entity.Resource;
import com.crm.retail.modules.iam.entity.Role;
import com.crm.retail.modules.iam.entity.RolePermission;
import com.crm.retail.modules.iam.entity.UserRole;
import com.crm.retail.modules.iam.repository.ActionRepository;
import com.crm.retail.modules.iam.repository.ModuleRepository;
import com.crm.retail.modules.iam.repository.PermissionRepository;
import com.crm.retail.modules.iam.repository.ResourceRepository;
import com.crm.retail.modules.iam.repository.RolePermissionRepository;
import com.crm.retail.modules.iam.repository.RoleRepository;
import com.crm.retail.modules.iam.repository.UserRoleRepository;
import com.crm.retail.modules.user.constant.UserStatus;
import com.crm.retail.modules.user.entity.User;
import com.crm.retail.modules.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final ModuleRepository moduleRepository;
    private final ResourceRepository resourceRepository;
    private final ActionRepository actionRepository;
    private final PermissionRepository permissionRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private final UserRoleRepository userRoleRepository;
    private final com.crm.retail.modules.user.repository.DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        initModules();
        initActions();
        initResources();
        initPermissions();
        initRoles();
        initDepartments();
        initAdminUser();
        initSalesManagerUser();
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
        createResourceIfNotExist("PROMOTION", "Khuyến mãi", "CATALOG");
        createResourceIfNotExist("ORDER", "Đơn hàng", "ORDER");
        createResourceIfNotExist("MEDIA", "Tệp media", "MEDIA");
        createResourceIfNotExist("DASHBOARD", "Dashboard", "DASHBOARD");
    }

    private void initPermissions() {
        // Core permissions
        String[] resources = {"AUTH", "USER", "DEPARTMENT", "CUSTOMER", "ROLE", "PERMISSION", "MODULE", "RESOURCE", "ACTION", "USER_ROLE", "USER_PERMISSION", "CATEGORY", "UNIT", "BRAND", "PRODUCT", "PROMOTION", "ORDER", "MEDIA", "DASHBOARD"};
        String[] actions = {"CREATE", "READ", "UPDATE", "DELETE", "RESTORE", "APPROVE", "ASSIGN"};

        for (String res : resources) {
            for (String act : actions) {
                String code = res + ":" + act;
                createPermissionIfNotExist(code, res + " " + act, res, act);
            }
        }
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
            assignPermissionToRoleByCode(managerRole, "ORDER:READ");
            assignPermissionToRoleByCode(managerRole, "ORDER:CREATE");
            assignPermissionToRoleByCode(managerRole, "ORDER:UPDATE");
            assignPermissionToRoleByCode(managerRole, "ORDER:DELETE");
            assignPermissionToRoleByCode(managerRole, "DASHBOARD:READ");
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

    private void initAdminUser() {
        User admin = userRepository.findByUsername("admin").orElse(null);
        if (admin == null) {
            log.info("Creating default admin user...");
            admin = User.builder()
                    .username("admin")
                    .passwordHash(passwordEncoder.encode("123456"))
                    .email("admin@crm.com")
                    .status(UserStatus.ACTIVE)
                    .createdBy("SYSTEM")
                    .tokenVersion(0)
                    .failedLoginCount(0)
                    .build();
            userRepository.save(admin);
            log.info("Default admin user created successfully.");
        }

        Role adminRole = roleRepository.findByCode("SYSTEM_ADMIN").orElse(null);
        if (admin != null && adminRole != null) {
            if (!userRoleRepository.existsByUserIdAndRoleId(admin.getId(), adminRole.getId())) {
                UserRole ur = new UserRole();
                ur.setUser(admin);
                ur.setRole(adminRole);
                ur.setCreatedBy("SYSTEM");
                userRoleRepository.save(ur);
                log.info("Assigned SYSTEM_ADMIN role to admin user.");
            }
        }
    }

    private void initDepartments() {
        createDepartmentIfNotExist("IT", "Phòng Công nghệ thông tin", "Quản trị hệ thống và hỗ trợ kỹ thuật.");
        createDepartmentIfNotExist("HR", "Phòng Nhân sự", "Quản lý nhân sự, tuyển dụng và đào tạo.");
        createDepartmentIfNotExist("SALES", "Phòng Kinh doanh", "Phát triển thị trường và chăm sóc khách hàng.");
        createDepartmentIfNotExist("MARKETING", "Phòng Marketing", "Quảng bá thương hiệu và truyền thông.");
    }

    // Helpers
    private void createDepartmentIfNotExist(String code, String name, String desc) {
        if (departmentRepository.findByCode(code).isEmpty()) {
            com.crm.retail.modules.user.entity.Department dept = com.crm.retail.modules.user.entity.Department.builder()
                    .code(code)
                    .name(name)
                    .description(desc)
                    .status(com.crm.retail.modules.user.constant.DepartmentStatus.ACTIVE)
                    .createdBy("SYSTEM")
                    .build();
            departmentRepository.save(dept);
            log.info("Department {} created successfully.", code);
        }
    }

    private com.crm.retail.modules.iam.entity.Module createModuleIfNotExist(String code, String name, String desc) {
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
            Module m = moduleRepository.findByCode(moduleCode).orElseThrow(() -> new RuntimeException("Module not found: " + moduleCode));
            Resource r = Resource.builder().code(code).name(name).module(m).createdBy("SYSTEM").build();
            return resourceRepository.save(r);
        });
    }

    private Permission createPermissionIfNotExist(String code, String name, String resourceCode, String actionCode) {
        return permissionRepository.findByCode(code).orElseGet(() -> {
            Resource r = resourceRepository.findByCode(resourceCode).orElseThrow(() -> new RuntimeException("Resource not found: " + resourceCode));
            Action a = actionRepository.findByCode(actionCode).orElseThrow(() -> new RuntimeException("Action not found: " + actionCode));
            Permission p = Permission.builder()
                    .code(code).name(name).resource(r).action(a).scope(PermissionScope.ALL)
                    .createdBy("SYSTEM").build();
            return permissionRepository.save(p);
        });
    }

    private Role createRoleIfNotExist(String code, String name, String description) {
        return roleRepository.findByCode(code).orElseGet(() -> {
            Role role = Role.builder()
                    .code(code).name(name).description(description).status(RoleStatus.ACTIVE).createdBy("SYSTEM").build();
            log.info("Role {} created successfully.", code);
            return roleRepository.save(role);
        });
    }

    private void initSalesManagerUser() {
        String username = "hoangngoclong";
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) {
            log.info("Creating sales manager user: {}...", username);
            user = User.builder()
                    .username(username)
                    .passwordHash(passwordEncoder.encode("123456"))
                    .email("hoangngoclong204@gmail.com")
                    .status(UserStatus.ACTIVE)
                    .createdBy("SYSTEM")
                    .tokenVersion(0)
                    .failedLoginCount(0)
                    .verifiedAt(LocalDateTime.now())
                    .build();
            userRepository.save(user);
            log.info("Sales manager user created successfully.");
        }

        Role salesManagerRole = roleRepository.findByCode("SALES_MANAGER").orElse(null);
        if (user != null && salesManagerRole != null) {
            if (!userRoleRepository.existsByUserIdAndRoleId(user.getId(), salesManagerRole.getId())) {
                UserRole ur = new UserRole();
                ur.setUser(user);
                ur.setRole(salesManagerRole);
                ur.setCreatedBy("SYSTEM");
                userRoleRepository.save(ur);
                log.info("Assigned SALES_MANAGER role to user: {}", username);
            }
        }
    }
}


