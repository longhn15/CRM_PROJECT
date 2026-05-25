package com.crm.retail.component;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.crm.retail.component.seed.ModulesResourcesActionsSeed;
import com.crm.retail.component.seed.PermissionsSeed;
import com.crm.retail.component.seed.RolesSeed;
import com.crm.retail.component.seed.UsersSeed;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final ModulesResourcesActionsSeed modulesResourcesActionsSeed;
    private final PermissionsSeed permissionsSeed;
    private final RolesSeed rolesSeed;
    private final UsersSeed usersSeed;

    @Override
    @Transactional
    public void run(String... args) {
        modulesResourcesActionsSeed.seed();
        permissionsSeed.seed();
        rolesSeed.seed();
        usersSeed.seed();
    }
}


