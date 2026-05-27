package com.crm.retail.component.seeder;

import java.time.LocalDateTime;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.crm.retail.modules.iam.entity.Role;
import com.crm.retail.modules.iam.entity.UserRole;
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
public class UserSeeder {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final com.crm.retail.modules.user.repository.DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public void seed() {
        initDepartments();
        initAdminUser();
        initSalesManagerUser();
    }

    private void initDepartments() {
        createDepartmentIfNotExist("IT", "Phòng Công nghệ thông tin", "Quản trị hệ thống và hỗ trợ kỹ thuật.");
        createDepartmentIfNotExist("HR", "Phòng Nhân sự", "Quản lý nhân sự, tuyển dụng và đào tạo.");
        createDepartmentIfNotExist("SALES", "Phòng Kinh doanh", "Phát triển thị trường và chăm sóc khách hàng.");
        createDepartmentIfNotExist("MARKETING", "Phòng Marketing", "Quảng bá thương hiệu và truyền thông.");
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
}
