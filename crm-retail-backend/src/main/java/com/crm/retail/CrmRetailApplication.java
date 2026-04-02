package com.crm.retail;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class CrmRetailApplication {

    public static void main(String[] args) {
        SpringApplication.run(CrmRetailApplication.class, args);
    }
}
