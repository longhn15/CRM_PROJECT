package com.crm.retail.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * JPA configuration enabling auditing support (@CreatedDate, @LastModifiedDate).
 */
@Configuration
@EnableJpaAuditing
public class JpaConfig {
}
