package com.crm.retail.component;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.crm.retail.component.seeder.CatalogStoreSupplierSeeder;
import com.crm.retail.component.seeder.IamModuleResourceActionSeeder;
import com.crm.retail.component.seeder.PermissionSeeder;
import com.crm.retail.component.seeder.RoleSeeder;
import com.crm.retail.component.seeder.UserSeeder;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final IamModuleResourceActionSeeder iamModuleResourceActionSeeder;
    private final PermissionSeeder permissionSeeder;
    private final RoleSeeder roleSeeder;
    private final UserSeeder userSeeder;
    private final CatalogStoreSupplierSeeder catalogStoreSupplierSeeder;

    @Override
    @Transactional
    public void run(String... args) {
        log.info("Starting database seed initialization...");
        
        log.info("Seeding IAM Modules, Resources, Actions...");
        iamModuleResourceActionSeeder.seed();
        
        log.info("Seeding IAM Permissions...");
        permissionSeeder.seed();
        
        log.info("Seeding IAM Roles and Role-Permission mappings...");
        roleSeeder.seed();
        
        log.info("Seeding departments, users, and user roles...");
        userSeeder.seed();
        
        log.info("Seeding product catalog, stores, and suppliers...");
        catalogStoreSupplierSeeder.seed();
        
        log.info("Database seed initialization completed successfully.");
    }
}
