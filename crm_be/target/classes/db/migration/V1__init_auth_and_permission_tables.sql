-- V1__init_auth_core_tables.sql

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

CREATE TABLE staff_profiles (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    employee_code VARCHAR(50) NOT NULL, 
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(36) NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by VARCHAR(36) NULL,

    PRIMARY KEY (id),
    CONSTRAINT uq_staff_user_id UNIQUE (user_id),
    CONSTRAINT uq_staff_employee_code UNIQUE (employee_code),
    CONSTRAINT uq_staff_phone UNIQUE (phone),
    CONSTRAINT fk_staff_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_staff_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'TERMINATED', 'SUSPENDED')),

    INDEX idx_staff_status_created_at (status, created_at ASC),
    FULLTEXT INDEX ft_staff_name (full_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
-- MODULES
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
-- RESOURCES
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
-- ACTIONS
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
-- PERMISSIONS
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
-- ROLE PERMISSIONS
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
-- USER PERMISSIONS
-- ========================
CREATE TABLE `user_permissions` (
    `id`            VARCHAR(36) PRIMARY KEY,
    `user_id`       VARCHAR(36)    NOT NULL,
    `permission_id` VARCHAR(36)    NOT NULL,
    `is_allowed`    TINYINT(1)  NOT NULL,
    `created_at`    DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by`    VARCHAR(36),
    UNIQUE KEY `uk_user_permission` (`user_id`, `permission_id`),
    FOREIGN KEY (`user_id`)       REFERENCES `users`(`id`)       ON DELETE CASCADE,
    FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
