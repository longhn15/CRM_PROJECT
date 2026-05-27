-- V1__init_database.sql
-- Consolidated database schema for CRM Retail system

-- ========================
-- 1. USERS
-- ========================
CREATE TABLE users (
    id VARCHAR(36) NOT NULL,
    username VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    last_login_at DATETIME NULL,
    failed_login_count INT NOT NULL DEFAULT 0,
    locked_until DATETIME NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    token_version INT NOT NULL DEFAULT 0,
    verified_at DATETIME NULL,
    deleted_at DATETIME NULL,
    deleted_by VARCHAR(36) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(36) NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by VARCHAR(36) NULL,

    PRIMARY KEY (id),
    CONSTRAINT uq_users_username UNIQUE (username),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT chk_users_token_version CHECK (token_version >= 0),
    CONSTRAINT chk_users_status CHECK (status IN ('ACTIVE', 'LOCKED', 'DISABLED', 'PENDING_VERIFICATION', 'DELETED')),

    INDEX idx_users_status_created_at (status, created_at ASC),
    FULLTEXT INDEX ft_users_search (username, email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 2. DEPARTMENTS
-- ========================
CREATE TABLE `departments` (
    `id`         VARCHAR(36) NOT NULL,
    `code`       VARCHAR(50) NOT NULL UNIQUE,
    `name`       VARCHAR(255) NOT NULL,
    `description` TEXT,
    `status`     VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36) NULL,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` VARCHAR(36) NULL,
    `deleted_at` DATETIME NULL,
    `deleted_by` VARCHAR(36) NULL,

    PRIMARY KEY (id),
    CONSTRAINT chk_departments_status CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 3. STAFF PROFILES
-- ========================
CREATE TABLE staff_profiles (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    employee_code VARCHAR(50) NOT NULL, 
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NULL,
    dob DATE NULL,
    address VARCHAR(500) NULL,
    position VARCHAR(255) NULL,
    department_id VARCHAR(36) NULL,
    joining_date DATE NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(36) NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by VARCHAR(36) NULL,
    deleted_at DATETIME NULL,
    deleted_by VARCHAR(36) NULL,

    PRIMARY KEY (id),
    CONSTRAINT uq_staff_user_id UNIQUE (user_id),
    CONSTRAINT uq_staff_employee_code UNIQUE (employee_code),
    CONSTRAINT uq_staff_phone UNIQUE (phone),
    CONSTRAINT fk_staff_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_staff_department_id FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
    CONSTRAINT chk_staff_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'TERMINATED', 'SUSPENDED')),

    INDEX idx_staff_status_created_at (status, created_at ASC),
    FULLTEXT INDEX ft_staff_name (full_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 4. AUTH SESSIONS
-- ========================
CREATE TABLE auth_sessions (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    session_code VARCHAR(255) NULL,
    token_family VARCHAR(36) NULL,
    refresh_token_hash VARCHAR(255) NULL,
    refresh_jti VARCHAR(36) NULL,
    parent_refresh_jti VARCHAR(36) NULL,
    client_type VARCHAR(20) NULL,
    ip_address VARCHAR(45) NULL,
    device_id VARCHAR(255) NULL,
    user_agent VARCHAR(255) NULL,
    issued_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    revoked_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(36) NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by VARCHAR(36) NULL,

    PRIMARY KEY (id),
    CONSTRAINT uq_auth_sessions_refresh_jti UNIQUE (refresh_jti),
    CONSTRAINT chk_auth_sessions_expires_at CHECK (expires_at >= issued_at),
    CONSTRAINT chk_auth_sessions_revoked_at CHECK (revoked_at IS NULL OR revoked_at >= issued_at),
    CONSTRAINT chk_auth_sessions_client_type CHECK (client_type IN ('WEB', 'IOS', 'ANDROID', 'DESKTOP')),
    CONSTRAINT fk_auth_sessions_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,

    INDEX idx_auth_sessions_user_id (user_id),
    INDEX idx_auth_sessions_token_family (token_family),
    INDEX idx_auth_sessions_expires_at (expires_at),
    INDEX idx_auth_sessions_revoked_at (revoked_at),
    INDEX idx_auth_sessions_device_id (device_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 5. REVOKED ACCESS TOKENS
-- ========================
CREATE TABLE revoked_access_tokens (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    access_jti VARCHAR(36) NOT NULL,
    reason VARCHAR(50) NOT NULL,
    expires_at DATETIME NOT NULL,
    revoked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(36) NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by VARCHAR(36) NULL,

    PRIMARY KEY (id),
    CONSTRAINT uq_revoked_access_tokens_access_jti UNIQUE (access_jti),
    CONSTRAINT chk_revoked_access_tokens_reason CHECK (reason IN ('LOGOUT', 'COMPROMISED', 'ADMIN_REVOKED', 'USER_DISABLED', 'ROLE_CHANGED')),
    CONSTRAINT fk_revoked_access_tokens_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,

    INDEX idx_revoked_access_tokens_expires_at (expires_at),
    INDEX idx_revoked_access_tokens_user_expiry (user_id, expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 6. ROLES
-- ========================
CREATE TABLE roles (
    id VARCHAR(36) NOT NULL,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(36) NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by VARCHAR(36) NULL,
    deleted_at DATETIME NULL,
    deleted_by VARCHAR(36) NULL,

    PRIMARY KEY (id),
    CONSTRAINT uq_roles_code UNIQUE (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 7. USER ROLES
-- ========================
CREATE TABLE user_roles (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    role_id VARCHAR(36) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(36) NULL,

    PRIMARY KEY (id),
    CONSTRAINT uk_user_role UNIQUE (user_id, role_id),
    CONSTRAINT fk_user_roles_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_user_roles_role_id FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    
    INDEX idx_user_roles_user_id (user_id),
    INDEX idx_user_roles_role_id (role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 8. MODULES
-- ========================
CREATE TABLE `modules` (
    `id`          VARCHAR(36) PRIMARY KEY,
    `code`        VARCHAR(50)  NOT NULL UNIQUE,
    `name`        VARCHAR(255) NOT NULL,
    `description` TEXT,
    `created_at`  DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by`  VARCHAR(36),
    `updated_at`  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by`  VARCHAR(36),
    `deleted_at`  DATETIME DEFAULT NULL,
    `deleted_by`  VARCHAR(36) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 9. RESOURCES
-- ========================
CREATE TABLE `resources` (
    `id`         VARCHAR(36) PRIMARY KEY,
    `module_id`  VARCHAR(36)     NOT NULL,
    `code`       VARCHAR(50)  NOT NULL UNIQUE,
    `name`       VARCHAR(255) NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` VARCHAR(36),
    `deleted_at`  DATETIME DEFAULT NULL,
    `deleted_by`  VARCHAR(36) DEFAULT NULL,
    FOREIGN KEY (`module_id`) REFERENCES `modules`(`id`) ON DELETE CASCADE,
    INDEX `idx_resources_module_id` (`module_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 10. ACTIONS
-- ========================
CREATE TABLE `actions` (
    `id`         VARCHAR(36) PRIMARY KEY,
    `code`       VARCHAR(50)  NOT NULL UNIQUE,
    `name`       VARCHAR(255) NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` VARCHAR(36),
    `deleted_at`  DATETIME DEFAULT NULL,
    `deleted_by`  VARCHAR(36) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 11. PERMISSIONS
-- ========================
CREATE TABLE `permissions` (
    `id`          VARCHAR(36) PRIMARY KEY,
    `code`        VARCHAR(100) NOT NULL UNIQUE,
    `resource_id` VARCHAR(36)     NOT NULL,
    `action_id`   VARCHAR(36)     NOT NULL,
    `name`        VARCHAR(255) NOT NULL,
    `description` TEXT,
    `scope`       ENUM('OWN', 'STORE', 'ALL') NOT NULL,
    `created_at`  DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by`  VARCHAR(36),
    `updated_at`  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by`  VARCHAR(36),
    `deleted_at`  DATETIME DEFAULT NULL,
    `deleted_by`  VARCHAR(36) DEFAULT NULL,
    
    FOREIGN KEY (`resource_id`) REFERENCES `resources`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`action_id`)   REFERENCES `actions`(`id`)   ON DELETE CASCADE,
    CONSTRAINT `uq_permissions_resource_action_scope` UNIQUE (`resource_id`, `action_id`, `scope`),
    INDEX `idx_permissions_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 12. ROLE PERMISSIONS
-- ========================
CREATE TABLE `role_permissions` (
    `id`            VARCHAR(36) PRIMARY KEY,
    `role_id`       VARCHAR(36) NOT NULL,
    `permission_id` VARCHAR(36) NOT NULL,
    `created_at`    DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by`    VARCHAR(36),
    UNIQUE KEY `uk_role_permission` (`role_id`, `permission_id`),
    FOREIGN KEY (`role_id`)       REFERENCES `roles`(`id`)       ON DELETE CASCADE,
    FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 13. USER PERMISSIONS
-- ========================
CREATE TABLE `user_permissions` (
    `id`            VARCHAR(36) PRIMARY KEY,
    `user_id`       VARCHAR(36)    NOT NULL,
    `permission_id` VARCHAR(36)    NOT NULL,
    `override_type` VARCHAR(20) NOT NULL DEFAULT 'INHERIT' COMMENT 'Kiểu ghi đè quyền: ALLOW, DENY, INHERIT',
    `created_at`    DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by`    VARCHAR(36),
    UNIQUE KEY `uk_user_permission` (`user_id`, `permission_id`),
    FOREIGN KEY (`user_id`)       REFERENCES `users`(`id`)       ON DELETE CASCADE,
    FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE CASCADE,
    CONSTRAINT `chk_override_type` CHECK (`override_type` IN ('ALLOW', 'DENY', 'INHERIT'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 14. AUDIT LOGS
-- ========================
CREATE TABLE audit_logs (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(36) NOT NULL,
    username VARCHAR(255) NOT NULL,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(255) NOT NULL,
    entity_name VARCHAR(255),
    old_value TEXT,
    new_value TEXT,
    description VARCHAR(500),
    ip_address VARCHAR(45),
    user_agent TEXT,
    timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(36),
    updated_by VARCHAR(36),
    deleted_at DATETIME,
    deleted_by VARCHAR(36)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity_type ON audit_logs(entity_type);
CREATE INDEX idx_audit_logs_entity_id ON audit_logs(entity_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- ========================
-- 15. CUSTOMERS
-- ========================
CREATE TABLE customers (
    id VARCHAR(36) PRIMARY KEY NOT NULL UNIQUE,
    code VARCHAR(50) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) UNIQUE,
    email VARCHAR(255) UNIQUE,
    gender_code VARCHAR(20),
    dob DATE,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(36),
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by VARCHAR(36),
    INDEX idx_code (code),
    INDEX idx_email (email),
    INDEX idx_phone (phone),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    CONSTRAINT fk_customers_created_by FOREIGN KEY (created_by) REFERENCES users(id),
    CONSTRAINT fk_customers_updated_by FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 16. CUSTOMER ADDRESSES
-- ========================
CREATE TABLE customer_addresses (
    id VARCHAR(36) PRIMARY KEY NOT NULL UNIQUE,
    customer_id VARCHAR(36) NOT NULL,
    recipient_name VARCHAR(255),
    phone VARCHAR(20),
    address_line VARCHAR(500),
    ward VARCHAR(100),
    district VARCHAR(100),
    province VARCHAR(100),
    is_default BOOLEAN DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(36),
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by VARCHAR(36),

    INDEX idx_customer_address_customer (customer_id),
    CONSTRAINT fk_customer_address_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 17. CATEGORIES
-- ========================
CREATE TABLE categories (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    parent_id VARCHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(36),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by VARCHAR(36),
    deleted_at TIMESTAMP NULL,
    deleted_by VARCHAR(36),
    
    CONSTRAINT fk_category_parent FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_categories_code ON categories(code);
CREATE INDEX idx_categories_parent_id ON categories(parent_id);
CREATE INDEX idx_categories_status ON categories(status);

-- ========================
-- 18. UNITS
-- ========================
CREATE TABLE `units` (
    `id` VARCHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `status` ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    `deleted_at` DATETIME NULL,
    `deleted_by` CHAR(36),

    INDEX idx_units_status_created_at (`status`, `created_at` ASC),
    INDEX idx_units_status_name (`status`, `name`),
    INDEX idx_units_code (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 19. BRANDS
-- ========================
CREATE TABLE `brands` (
    `id` VARCHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `status` ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    `deleted_at` DATETIME NULL,
    `deleted_by` CHAR(36),

    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX idx_brands_status_created_at (`status`, `created_at` ASC),
    INDEX idx_brands_name (`name`),
    INDEX idx_brands_code (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 20. PRODUCTS
-- ========================
CREATE TABLE `products` (
    `id` VARCHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `description` TEXT,
    `status` ENUM('DRAFT', 'ACTIVE', 'INACTIVE', 'DISCONTINUED') NOT NULL DEFAULT 'DRAFT',
    `category_id` VARCHAR(36),
    `brand_id` VARCHAR(36),
    `unit_id` VARCHAR(36),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` VARCHAR(36),
    `deleted_at` DATETIME NULL,
    `deleted_by` VARCHAR(36),

    FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`unit_id`) REFERENCES `units`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX idx_products_deleted_at (`deleted_at`),
    INDEX idx_products_category_status_created_at (`category_id`, `status`, `created_at` DESC),
    INDEX idx_products_brand_status_created_at (`brand_id`, `status`, `created_at` DESC),
    INDEX idx_products_status_created_at (`status`, `created_at` DESC),
    
    FULLTEXT INDEX `ft_products_search` (`name`, `description`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 21. MEDIA
-- ========================
CREATE TABLE `media` (
    `id` VARCHAR(36) PRIMARY KEY,
    `url` VARCHAR(2048) NOT NULL,
    `storage_key` VARCHAR(255),
    `provider` ENUM('LOCAL', 'AWS_S3', 'CLOUDINARY') NOT NULL,
    `resource_type` ENUM('IMAGE', 'VIDEO', 'FILE') NOT NULL,
    `format` VARCHAR(50),
    `mime_type` VARCHAR(100),
    `size` INT,
    `status` ENUM('PENDING', 'ACTIVE', 'DELETED') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` VARCHAR(36),
    `deleted_at` DATETIME NULL,
    `deleted_by` VARCHAR(36),

    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX idx_media_type_status (`resource_type`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 22. ATTRIBUTE TYPES
-- ========================
CREATE TABLE `attribute_types` (
    `id`         VARCHAR(36) PRIMARY KEY,
    `name`       VARCHAR(100) NOT NULL,
    `code`       VARCHAR(100) NOT NULL UNIQUE,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_attribute_types_code (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 23. PRODUCT ATTRIBUTE VALUES
-- ========================
CREATE TABLE `product_attribute_values` (
    `id`                VARCHAR(36) PRIMARY KEY,
    `product_id`        VARCHAR(36) NOT NULL,
    `attribute_type_id` VARCHAR(36) NOT NULL,
    `value`             VARCHAR(255) NOT NULL,

    FOREIGN KEY (`product_id`)        REFERENCES `products`(`id`)        ON DELETE CASCADE,
    FOREIGN KEY (`attribute_type_id`) REFERENCES `attribute_types`(`id`) ON DELETE RESTRICT,

    UNIQUE KEY uq_product_attr_value (`product_id`, `attribute_type_id`, `value`),
    INDEX idx_pav_product            (`product_id`),
    INDEX idx_pav_attr_type          (`attribute_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 24. PRODUCT VARIANTS
-- ========================
CREATE TABLE `product_variants` (
    `id`         VARCHAR(36) PRIMARY KEY,
    `product_id` VARCHAR(36) NOT NULL,
    `name`       VARCHAR(255) NULL,
    `sku`        VARCHAR(100) NOT NULL UNIQUE,
    `barcode`    VARCHAR(100) UNIQUE,
    `status`     ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    `is_default` BOOLEAN NOT NULL DEFAULT FALSE,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` VARCHAR(36),
    `deleted_at` DATETIME NULL,
    `deleted_by` VARCHAR(36),

    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`)    ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`)    ON DELETE SET NULL,
    FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)    ON DELETE SET NULL,

    INDEX idx_variants_product_status (`product_id`, `status`),
    INDEX idx_variants_deleted_at     (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 25. PRODUCT MEDIA
-- ========================
CREATE TABLE `product_media` (
    `id` VARCHAR(36) PRIMARY KEY,
    `product_id` VARCHAR(36) NULL,
    `media_id` VARCHAR(36) NOT NULL,
    `variant_id` VARCHAR(36) NULL,
    `sort_order` INT DEFAULT 0 CHECK (`sort_order` >= 0),
    `is_thumbnail` TINYINT(1) DEFAULT 0,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36),

    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`media_id`) REFERENCES `media`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE CASCADE,

    INDEX idx_product_media_lookup (`product_id`, `sort_order` ASC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 26. PRODUCT VARIANT ATTRIBUTE VALUES
-- ========================
CREATE TABLE `product_variant_attribute_values` (
    `variant_id`         VARCHAR(36) NOT NULL,
    `attribute_value_id` VARCHAR(36) NOT NULL,

    PRIMARY KEY (`variant_id`, `attribute_value_id`),
    FOREIGN KEY (`variant_id`)         REFERENCES `product_variants`(`id`)         ON DELETE CASCADE,
    FOREIGN KEY (`attribute_value_id`) REFERENCES `product_attribute_values`(`id`) ON DELETE RESTRICT,

    INDEX idx_pvav_attr_value (`attribute_value_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 27. STORES
-- ========================
CREATE TABLE `stores` (
    `id` VARCHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `type` ENUM('MAIN_STORE', 'BRANCH') NOT NULL DEFAULT 'BRANCH',
    `phone` VARCHAR(50),
    `email` VARCHAR(255),
    `address_line` VARCHAR(255),
    `ward` VARCHAR(100),
    `district` VARCHAR(100),
    `province` VARCHAR(100),
    `status` ENUM('ACTIVE', 'INACTIVE', 'MAINTENANCE', 'CLOSED', 'DELETED') NOT NULL DEFAULT 'ACTIVE',
    `opened_at` TIME NOT NULL,
    `closed_at` TIME NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` VARCHAR(36),
    `deleted_at` DATETIME NULL,
    `deleted_by` VARCHAR(36),

    CHECK (`closed_at` > `opened_at`),

    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX `idx_stores_status_created_at` (`status`, `created_at` ASC),
    INDEX `idx_stores_location` (`province`, `district`,`ward`),
    INDEX `idx_stores_deleted_at` (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 28. STAFF STORE ASSIGNMENTS
-- ========================
CREATE TABLE `staff_store_assignments` (
    `id` VARCHAR(36) PRIMARY KEY,
    `store_id` VARCHAR(36) NOT NULL,
    `staff_id` VARCHAR(36) NOT NULL,
    `joined_at` DATE,
    `left_at` DATE,
    `status` ENUM('ACTIVE', 'INACTIVE', 'MOVED') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` VARCHAR(36),

    UNIQUE KEY `uk_store_staff` (`store_id`, `staff_id`),

    FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`staff_id`) REFERENCES `staff_profiles`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX `idx_store_staff_status` (`status`, `joined_at` ASC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 29. STORE VARIANTS
-- ========================
CREATE TABLE `store_variants` (
    `id`             VARCHAR(36) PRIMARY KEY,
    `store_id`       VARCHAR(36) NOT NULL,
    `product_id`     VARCHAR(36) NOT NULL,
    `variant_id`     VARCHAR(36) NOT NULL,
    `status`         ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    `is_sellable`    TINYINT(1) NOT NULL DEFAULT 1,
    `is_displayed`   TINYINT(1) NOT NULL DEFAULT 1,
    `reorder_point`  INT NOT NULL DEFAULT 0 CHECK (`reorder_point` >= 0),
    `safety_stock`   INT NOT NULL DEFAULT 0 CHECK (`safety_stock` >= 0),
    `created_at`     DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by`     VARCHAR(36),
    `updated_at`     DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by`     VARCHAR(36),
    `deleted_at`     DATETIME DEFAULT NULL,
    `deleted_by`     VARCHAR(36) DEFAULT NULL,

    UNIQUE KEY `uk_store_variant` (`store_id`, `variant_id`),
    FOREIGN KEY (`store_id`)   REFERENCES `stores`(`id`)   ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`)    ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`)    ON DELETE SET NULL,
    FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)    ON DELETE SET NULL,

    INDEX `idx_sv_store_filter`   (`store_id`, `status`, `is_sellable`, `is_displayed`),
    INDEX `idx_sv_store_product`  (`store_id`, `product_id`),
    INDEX `idx_sv_variant`        (`variant_id`),
    INDEX `idx_sv_deleted_at`     (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 30. STORE VARIANT PRICES
-- ========================
CREATE TABLE `store_variant_prices` (
    `id`             VARCHAR(36) PRIMARY KEY,
    `store_id`       VARCHAR(36) NOT NULL,
    `variant_id`     VARCHAR(36) NOT NULL,
    `selling_price`  DECIMAL(15,2) NOT NULL CHECK (`selling_price` >= 0),
    `currency`       VARCHAR(10) DEFAULT 'VND',
    `start_at`       DATETIME NOT NULL,
    `end_at`         DATETIME DEFAULT NULL,
    `status`         ENUM('DRAFT', 'APPROVED', 'DISABLED') NOT NULL DEFAULT 'DRAFT',
    `created_at`     DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by`     VARCHAR(36),
    `updated_at`     DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by`     VARCHAR(36),
    `deleted_at`     DATETIME DEFAULT NULL,
    `deleted_by`     VARCHAR(36) DEFAULT NULL,

    CHECK (`end_at` IS NULL OR `end_at` > `start_at`),

    FOREIGN KEY (`store_id`)   REFERENCES `stores`(`id`)   ON DELETE CASCADE,
    FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`)    ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`)    ON DELETE SET NULL,
    FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)    ON DELETE SET NULL,

    INDEX `idx_prices_lookup` (`store_id`, `variant_id`, `status`, `start_at`, `end_at`),
    INDEX `idx_prices_variant_time` (`variant_id`, `start_at` DESC),
    INDEX `idx_prices_deleted_at` (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 31. SUPPLIERS
-- ========================
CREATE TABLE `suppliers` (
    `id` VARCHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `supplier_group_id` VARCHAR(36),
    `tax_code` VARCHAR(50),
    
    -- Liên hệ
    `contact_name` VARCHAR(255),
    `phone` VARCHAR(50) UNIQUE,
    `email` VARCHAR(255) UNIQUE,
    `website` VARCHAR(255),
    
    -- Địa chỉ
    `address_line` VARCHAR(255),
    `ward` VARCHAR(255) DEFAULT NULL,
    `district` VARCHAR(255) DEFAULT NULL,
    `province` VARCHAR(255) DEFAULT NULL,
    
    -- Thông tin tài chính
    `bank_name` VARCHAR(255),
    `bank_account_no` VARCHAR(50),
    `bank_account_name` VARCHAR(255),
    `currency_code` VARCHAR(3) DEFAULT 'VND',
    
    -- Quản trị
    `status` ENUM('ACTIVE', 'INACTIVE', 'BLACKLISTED') NOT NULL DEFAULT 'ACTIVE',
    `note` TEXT,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` VARCHAR(36),
    `deleted_at` DATETIME NULL,
    `deleted_by` VARCHAR(36),
    
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    
    INDEX `idx_suppliers_status` (`status`),
    INDEX `idx_suppliers_group` (`supplier_group_id`),
    INDEX `idx_suppliers_location` (`province`, `district`, `ward`),
    FULLTEXT INDEX `ft_suppliers_name` (`name`, `contact_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 32. PURCHASE ORDERS
-- ========================
CREATE TABLE `purchase_orders` (
    `id` VARCHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `supplier_id` VARCHAR(36) NOT NULL,
    `store_id` VARCHAR(36) NOT NULL,
    
    -- Trạng thái & Quy trình
    `status` ENUM('DRAFT', 'ORDERED', 'PARTIALLY_RECEIVED', 'COMPLETED', 'CANCELLED', 'RETURNED') DEFAULT 'DRAFT',
    `order_date` DATE NOT NULL,
    `expected_delivery_date` DATE,
    `received_at` DATETIME,
    
    -- Tài chính
    `subtotal_amount` DECIMAL(15,2) DEFAULT 0 CHECK (`subtotal_amount` >= 0),
    `discount_amount` DECIMAL(15,2) DEFAULT 0 CHECK (`discount_amount` >= 0),
    `tax_amount` DECIMAL(15,2) DEFAULT 0 CHECK (`tax_amount` >= 0),
    `shipping_fee` DECIMAL(15,2) DEFAULT 0 CHECK (`shipping_fee` >= 0),
    `final_amount` DECIMAL(15,2) NOT NULL CHECK (`final_amount` >= 0),
    
    -- Thông tin bổ sung
    `payment_term_days` INT DEFAULT 0 CHECK (`payment_term_days` >= 0),
    `note` TEXT,
    
    -- Quản trị hệ thống
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` VARCHAR(36),
    `deleted_at` DATETIME NULL,
    `deleted_by` VARCHAR(36),
    
    CONSTRAINT `fk_po_supplier` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_po_store` FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_po_created_by` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_po_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_po_deleted_by` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    
    CONSTRAINT `chk_po_delivery_date` CHECK (`expected_delivery_date` IS NULL OR `expected_delivery_date` >= `order_date`),
    
    INDEX `idx_po_supplier_date` (`supplier_id`, `order_date` DESC),
    INDEX `idx_po_store_date` (`store_id`, `order_date` DESC),
    INDEX `idx_po_status_date` (`status`, `order_date` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 33. PURCHASE ORDER ITEMS
-- ========================
CREATE TABLE `purchase_order_items` (
    `id` VARCHAR(36) PRIMARY KEY,
    `purchase_order_id` VARCHAR(36) NOT NULL,
    `variant_id` VARCHAR(36) NOT NULL,
    
    -- Snapshot
    `variant_name_snapshot` VARCHAR(255) NOT NULL,
    `sku_snapshot` VARCHAR(100) NOT NULL,
    
    -- Số lượng
    `ordered_qty` INT NOT NULL CHECK (`ordered_qty` > 0),
    `received_qty` INT DEFAULT 0 CHECK (`received_qty` >= 0),
    
    -- Đơn giá & Chiết khấu
    `unit_cost` DECIMAL(15,2) NOT NULL CHECK (`unit_cost` >= 0),
    `discount_rate` DECIMAL(5,2) DEFAULT 0 CHECK (`discount_rate` BETWEEN 0 AND 100),
    `discount_amount` DECIMAL(15,2) DEFAULT 0 CHECK (`discount_amount` >= 0),
    
    -- Thuế
    `tax_rate` DECIMAL(5,2) DEFAULT 0 CHECK (`tax_rate` BETWEEN 0 AND 100),
    `tax_amount` DECIMAL(15,2) DEFAULT 0 CHECK (`tax_amount` >= 0),
    
    -- Thành tiền
    `line_total` DECIMAL(15,2) NOT NULL CHECK (`line_total` >= 0),
    
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36),
    
    CONSTRAINT `fk_poi_purchase_order` FOREIGN KEY (`purchase_order_id`) REFERENCES `purchase_orders`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_poi_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_poi_created_by` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    
    INDEX `idx_poi_variant` (`variant_id`),
    INDEX `idx_poi_order` (`purchase_order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 34. GOODS RECEIPTS
-- ========================
CREATE TABLE `goods_receipts` (
    `id` VARCHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `purchase_order_id` VARCHAR(36) NULL,
    `store_id` VARCHAR(36) NOT NULL,
    `status` ENUM('DRAFT', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    `received_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `received_by` VARCHAR(36) NOT NULL,
    `note` TEXT,
    CONSTRAINT `fk_gr_store` FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_gr_purchase_order` FOREIGN KEY (`purchase_order_id`) REFERENCES `purchase_orders`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_gr_received_by` FOREIGN KEY (`received_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 35. GOODS RECEIPT ITEMS
-- ========================
CREATE TABLE `goods_receipt_items` (
    `id` VARCHAR(36) PRIMARY KEY,
    `goods_receipt_id` VARCHAR(36) NOT NULL,
    `variant_id` VARCHAR(36) NOT NULL,
    `purchase_order_item_id` VARCHAR(36) NULL,
    `batch_code` VARCHAR(50) DEFAULT 'N/A',
    `expiry_date` DATE NULL,
    `actual_qty` INT NOT NULL CHECK (`actual_qty` > 0),
    `unit_cost` DECIMAL(15,2) NOT NULL CHECK (`unit_cost` >= 0),
    CONSTRAINT `fk_gri_goods_receipt` FOREIGN KEY (`goods_receipt_id`) REFERENCES `goods_receipts`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_gri_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_gri_po_item` FOREIGN KEY (`purchase_order_item_id`) REFERENCES `purchase_order_items`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 36. INVENTORIES
-- ========================
CREATE TABLE `inventories` (
    `id` VARCHAR(36) PRIMARY KEY,
    `store_id` VARCHAR(36) NOT NULL,
    `variant_id` VARCHAR(36) NOT NULL,
    `batch_code` VARCHAR(50) NOT NULL,
    `expiry_date` DATE NOT NULL DEFAULT '9999-12-31',
    `on_hand_qty` INT NOT NULL DEFAULT 0 CHECK (`on_hand_qty` >= 0),
    `reserved_qty` INT NOT NULL DEFAULT 0 CHECK (`reserved_qty` >= 0),
    UNIQUE KEY `uk_store_variant_batch_expiry` (`store_id`, `variant_id`, `batch_code`, `expiry_date`),
    CONSTRAINT `fk_inv_store` FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_inv_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================
-- 37. INVENTORY TRANSACTIONS
-- ========================
CREATE TABLE `inventory_transactions` (
    `id` VARCHAR(36) PRIMARY KEY,
    `store_id` VARCHAR(36) NOT NULL,
    `variant_id` VARCHAR(36) NOT NULL,
    `transaction_type` ENUM('PURCHASE_IN', 'SALE_OUT', 'TRANSFER_IN', 'TRANSFER_OUT', 'ADJUSTMENT') NOT NULL,
    `ref_type` ENUM('GRN', 'ORDER', 'TRANSFER', 'STOCKTAKE') NOT NULL,
    `ref_id` VARCHAR(36) NOT NULL,
    `qty_change` INT NOT NULL,
    `batch_code` VARCHAR(50) NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36),
    CONSTRAINT `fk_inv_tx_store` FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_inv_tx_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_inv_tx_created_by` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    INDEX `idx_inv_tx_store_variant_date` (`store_id`, `variant_id`, `created_at` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
