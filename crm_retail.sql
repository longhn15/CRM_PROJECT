SET FOREIGN_KEY_CHECKS = 0;

-- ==========================================
-- IAM / STAFF
-- ==========================================

CREATE TABLE `users` (
    `id` CHAR(36) PRIMARY KEY,
    `username` VARCHAR(255) NOT NULL UNIQUE,
    `email` VARCHAR(255) UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `last_login_at` DATETIME,
    `failed_login_count` INT NOT NULL DEFAULT 0,
    `locked_until` DATETIME,
    `status` ENUM('ACTIVE', 'LOCKED', 'DISABLED', 'PENDING_VERIFICATION', 'DELETED') NOT NULL DEFAULT 'ACTIVE',
    `token_version` INT DEFAULT 0 CHECK (`token_version` >= 0),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX `idx_users_status_created_at` (status, created_at ASC),
    FULLTEXT INDEX ft_users_search (username, email)
);

CREATE TABLE `staff_profiles` (
    `id` CHAR(36) PRIMARY KEY,
    `user_id` CHAR(36) NOT NULL UNIQUE,
    `employee_code` VARCHAR(50) NOT NULL UNIQUE, 
    `full_name` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(50) UNIQUE,
    `status` ENUM('ACTIVE', 'INACTIVE', 'TERMINATED', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX idx_staff_status_created_at (status, created_at ASC),
    FULLTEXT INDEX ft_staff_name (full_name)
);

CREATE TABLE `roles` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `description` TEXT,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36)
);

CREATE TABLE `modules` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `description` TEXT,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36)
);

CREATE TABLE `resources` (
    `id` CHAR(36) PRIMARY KEY,
    `module_id` CHAR(36),
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    FOREIGN KEY (`module_id`) REFERENCES `modules`(`id`) ON DELETE CASCADE,
);

CREATE TABLE `actions` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
);

CREATE TABLE `permissions` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(100) NOT NULL UNIQUE,
    `resource_id` CHAR(36) NOT NULL,
    `action_id` CHAR(36) NOT NULL,
    `scope` ENUM('OWN', 'STORE', 'ALL') NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    FOREIGN KEY (`resource_id`) REFERENCES `resources`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`action_id`) REFERENCES `actions`(`id`) ON DELETE CASCADE,

    CONSTRAINT uq_permissions_resource_action_scope UNIQUE (resource_id, action_id, scope),
);

CREATE TABLE `user_roles` (
    `id` CHAR(36) PRIMARY KEY,
    `user_id` CHAR(36) NOT NULL,
    `role_id` CHAR(36) NOT NULL,
    `assigned_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE,

    CONSTRAINT uk_user_role UNIQUE (user_id, role_id)
);

CREATE TABLE `role_permissions` (
    `id` CHAR(36) PRIMARY KEY,
    `role_id` CHAR(36) NOT NULL,
    `permission_id` CHAR(36) NOT NULL,
    `assigned_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE CASCADE,

    UNIQUE KEY `uk_role_permission` (`role_id`, `permission_id`),
);

CREATE TABLE `user_permissions` (
    `id` CHAR(36) PRIMARY KEY,
    `user_id` CHAR(36) NOT NULL,
    `permission_id` CHAR(36) NOT NULL,
    `is_allowed` TINYINT(1) NOT NULL DEFAULT 1,
    `assigned_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE CASCADE,

    UNIQUE KEY `uk_user_permission` (`user_id`, `permission_id`),
);

CREATE TABLE `auth_sessions` (
    `id` CHAR(36) PRIMARY KEY,
    `user_id` CHAR(36) NOT NULL,
    `session_code` VARCHAR(255),
    `token_family` CHAR(36),
    `refresh_token_hash` VARCHAR(255),
    `refresh_jti` CHAR(36) UNIQUE,
    `parent_refresh_jti` CHAR(36),
    `client_type` ENUM('WEB', 'IOS', 'ANDROID', 'DESKTOP'),
    `ip_address` VARCHAR(45),
    `device_id` VARCHAR(255),
    `user_agent` VARCHAR(255),
    `issued_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `expires_at` DATETIME NOT NULL,
    `revoked_at` DATETIME,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    CHECK (`expires_at` >= `issued_at`),
    CHECK (`revoked_at` IS NULL OR `revoked_at` >= `issued_at`),
    
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,

    INDEX idx_auth_sessions_user_id (user_id),
    INDEX idx_auth_sessions_token_family (token_family),
    INDEX idx_auth_sessions_expires_at (expires_at),
    INDEX idx_auth_sessions_revoked_at (revoked_at),
    INDEX idx_auth_sessions_device_id (device_id)
);

CREATE TABLE `revoked_access_tokens` (
    `id` CHAR(36) PRIMARY KEY,
    `user_id` CHAR(36) NOT NULL,
    `access_jti` CHAR(36) NOT NULL UNIQUE,
    `reason` ENUM('LOGOUT', 'COMPROMISED', 'ADMIN_REVOKED', 'USER_DISABLED', 'ROLE_CHANGED') NOT NULL,
    `expires_at` DATETIME NOT NULL,
    `revoked_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE

    INDEX idx_expires_at (expires_at),
    INDEX idx_user_expiry (user_id, expires_at)
);

CREATE TABLE `audit_logs` (
    `id` CHAR(36) PRIMARY KEY,
    `actor_user_id` CHAR(36),
    `action_code` VARCHAR(100),
    `target_type` VARCHAR(100),
    `target_id` CHAR(36),
    `metadata` JSON,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    FOREIGN KEY (`actor_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX idx_audit_logs_actor_user_id (actor_user_id),
    INDEX idx_audit_logs_action_code (action_code),
    INDEX idx_audit_logs_target_type_target_id (target_type, target_id),
    INDEX idx_audit_logs_created_at (created_at)
);

-- ==========================================
-- STORES / ORG
-- ==========================================

CREATE TABLE `stores` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `type` ENUM('MAIN_STORE', 'BRANCH') NOT NULL DEFAULT 'BRANCH',
    `phone` VARCHAR(50),
    `email` VARCHAR(255),
    `address_line` VARCHAR(255),
    `ward` VARCHAR(100),
    `district` VARCHAR(100),
    `province` VARCHAR(100),
    `status` ENUM('ACTIVE', 'INACTIVE', 'MAINTENANCE', 'CLOSED') NOT NULL DEFAULT 'ACTIVE',
    `opened_at` TIME NOT NULL,
    `closed_at` TIME NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    CHECK (`closed_at` > `opened_at`),

    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX `idx_stores_status_created_at` (`status`, `created_at` ASC),
    INDEX `idx_stores_location` (`province`, `district`,`ward`)
);

CREATE TABLE `staff_store_assignments` (
    `id` CHAR(36) PRIMARY KEY,
    `store_id` CHAR(36) NOT NULL,
    `staff_id` CHAR(36) NOT NULL,
    `joined_at` DATE,
    `left_at` DATE,
    `status` ENUM('ACTIVE', 'INACTIVE', 'MOVED') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY `uk_store_staff` (`store_id`, `staff_id`),

    FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`staff_id`) REFERENCES `staff_profiles`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX `idx_store_staff_status` (`status`, `joined_at` ASC)
);

-- ==========================================
-- MASTER DATA
-- ==========================================

CREATE TABLE `categories` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `description` TEXT,
    `status` ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    `parent_id` CHAR(36),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    FOREIGN KEY (`parent_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX idx_categories_parent_status (parent_id, status),
    INDEX idx_categories_status_created_at (status, created_at ASC),
    INDEX idx_categories_name (name)

);

CREATE TABLE `brands` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `status` ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX idx_brands_status_created_at (status, created_at ASC),
    INDEX idx_brands_name (name)

);

CREATE TABLE `units` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `status` ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    INDEX idx_units_status_created_at (status, created_at ASC),
    INDEX idx_units_status_name (status, name),
);

CREATE TABLE `products` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `sku` VARCHAR(100),
    `barcode` VARCHAR(100) UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `description` TEXT,
    `status` ENUM('DRAFT', 'ACTIVE', 'INACTIVE', 'DISCONTINUED') NOT NULL DEFAULT 'DRAFT',
    `category_id` CHAR(36),
    `brand_id` CHAR(36),
    `unit_id` CHAR(36),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`unit_id`) REFERENCES `units`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX idx_products_sku (sku),
    INDEX idx_products_category_status_created_at (category_id, status, created_at DESC),
    INDEX idx_products_brand_status_created_at (brand_id, status, created_at DESC),
    INDEX idx_products_status_created_at (status, created_at DESC),
    
    FULLTEXT INDEX `ft_products_search` (`name`, `description`)
);

CREATE TABLE `store_products` (
    `id` CHAR(36) PRIMARY KEY,
    `store_id` CHAR(36) NOT NULL,
    `product_id` CHAR(36) NOT NULL,
    `status` ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    `is_sellable` TINYINT(1) DEFAULT 1,
    `is_displayed` TINYINT(1) DEFAULT 1,
    `reorder_point` INT DEFAULT 0 CHECK (`reorder_point` >= 0),
    `safety_stock` INT DEFAULT 0 CHECK (`safety_stock` >= 0),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    UNIQUE KEY `uk_store_product` (`store_id`, `product_id`),

    FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    NDEX idx_store_products_store_filter (store_id, status, is_sellable, is_displayed),
    INDEX idx_store_products_product_id (product_id)
);

CREATE TABLE `store_product_prices` (
    `id` CHAR(36) PRIMARY KEY,
    `store_id` CHAR(36) NOT NULL,
    `product_id` CHAR(36) NOT NULL,
    `selling_price` DECIMAL(15,2) NOT NULL CHECK (`selling_price` >= 0),
    `currency` VARCHAR(10) DEFAULT 'VND',
    `start_at` DATETIME NOT NULL,
    `end_at` DATETIME,
    `status` ENUM('DRAFT', 'APPROVED', 'DISABLED') NOT NULL DEFAULT 'DRAFT',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    CHECK (`end_at` IS NULL OR `end_at` > `start_at`),

    FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX idx_prices_lookup (store_id, product_id, status, start_at, end_at),
    INDEX idx_prices_product_time (product_id, start_at DESC)
);

-- ==========================================
-- INVENTORY
-- ==========================================

CREATE TABLE `inventories` (
    `id` CHAR(36) PRIMARY KEY,
    `store_id` CHAR(36) NOT NULL,
    `product_id` CHAR(36) NOT NULL,
    `on_hand_qty` INT NOT NULL DEFAULT 0 CHECK (`on_hand_qty` >= 0),
    `reserved_qty` INT NOT NULL DEFAULT 0 CHECK (`reserved_qty` >= 0 AND `reserved_qty` <= `on_hand_qty`),
    `available_qty` INT NOT NULL DEFAULT 0,
    `last_movement_at` DATETIME,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    UNIQUE KEY `uk_inventory_store_product` (`store_id`, `product_id`),

    CHECK (`available_qty` = `on_hand_qty` - `reserved_qty`),

    FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
);

CREATE TABLE `inventory_transactions` (
    `id` CHAR(36) PRIMARY KEY,
    `store_id` CHAR(36) NOT NULL,
    `product_id` CHAR(36) NOT NULL,
    `transaction_type` ENUM('PURCHASE_IN', 'SALE_OUT', 'TRANSFER_IN', 'TRANSFER_OUT') NOT NULL,
    `ref_type` ENUM('ORDER', 'STOCKTAKE', 'RETURN', 'PURCHASE_ORDER', 'TRANSFER') NOT NULL,
    `ref_id` CHAR(36) NOT NULL,
    `qty_change` INT NOT NULL CHECK (`qty_change` >= 0),
    `before_qty` INT NOT NULL CHECK (`before_qty` >= 0),
    `after_qty` INT NOT NULL CHECK (`after_qty` >= 0),
    `note` TEXT,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX `idx_inv_trans_ref` (`ref_type`, `ref_id`),
    INDEX `idx_inv_trans_store_product_time` (`store_id`, `product_id`, `created_at` DESC),
    INDEX `idx_inv_trans_type` (`transaction_type`, `created_at` DESC)
);

CREATE TABLE `stocktakes` (
    `id` CHAR(36) PRIMARY KEY,
    `store_id` CHAR(36) NOT NULL,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `status` ENUM('DRAFT', 'COUNTING', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    `counted_at` DATETIME,
    `approved_at` DATETIME,
    `approved_by` CHAR(36),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`approved_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX idx_stocktakes_store_status_created (store_id, status, created_at DESC)

);

CREATE TABLE `stocktake_items` (
    `id` CHAR(36) PRIMARY KEY,
    `stocktake_id` CHAR(36) NOT NULL,
    `product_id` CHAR(36) NOT NULL,
    `system_qty` INT NOT NULL DEFAULT 0 CHECK (`system_qty` >= 0),
    `counted_qty` INT NOT NULL DEFAULT 0 CHECK (`counted_qty` >= 0),
    `variance_qty` INT NOT NULL,
    `note` TEXT,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    UNIQUE KEY `uk_stocktake_product` (`stocktake_id`, `product_id`),
    CHECK (`variance_qty` = `counted_qty` - `system_qty`),
    FOREIGN KEY (`stocktake_id`) REFERENCES `stocktakes`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
);

-- ==========================================
-- CRM
-- ==========================================

CREATE TABLE `customers` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `full_name` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(50) UNIQUE,
    `email` VARCHAR(255) UNIQUE,
    `gender_code` ENUM('MALE', 'FEMALE', 'OTHER'),
    `dob` DATE,
    `status` ENUM('ACTIVE', 'INACTIVE', 'BLOCKED', 'DELETED') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX idx_customers_status_created_at (status, created_at DESC),
    FULLTEXT INDEX ft_customers_search (full_name, email)
);

CREATE TABLE `customer_addresses` (
    `id` CHAR(36) PRIMARY KEY,
    `customer_id` CHAR(36) NOT NULL,
    `recipient_name` VARCHAR(255),
    `phone` VARCHAR(50),
    `address_line` VARCHAR(255),
    `ward` VARCHAR(100),
    `district` VARCHAR(100),
    `province` VARCHAR(100),
    `is_default` TINYINT(1) DEFAULT 0,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX idx_cust_addr_list (customer_id, is_default DESC),
    INDEX idx_cust_addr_location (province, district, ward)
);

CREATE TABLE `customer_segments` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `status` ENUM('DRAFT', 'ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'DRAFT',
    `segment_type` VARCHAR(100),
    `rules` JSON,
    `tier_level` INT DEFAULT 0 CHECK (`tier_level` >= 0),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),

    INDEX idx_segments_status_tier (status, tier_level DESC),
    INDEX idx_segments_type_status (segment_type, status),
    INDEX idx_segments_name (name)
);

CREATE TABLE `customer_segment_members` (
    `id` CHAR(36) PRIMARY KEY,
    `customer_id` CHAR(36) NOT NULL,
    `segment_id` CHAR(36) NOT NULL,
    `joined_at` DATE NOT NULL,
    `expires_at` DATETIME,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    UNIQUE KEY `uk_customer_segment` (`customer_id`, `segment_id`),
    CHECK (`expires_at` IS NULL OR `expires_at` >= `joined_at`),
    
    FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`segment_id`) REFERENCES `customer_segments`(`id`) ON DELETE CASCADE,

    INDEX `idx_segment_members_expires` (`expires_at`)
);

-- ==========================================
-- SALES
-- ==========================================

CREATE TABLE `orders` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `store_id` CHAR(36) NOT NULL,
    `customer_id` CHAR(36) NOT NULL,
    `salesperson_id` CHAR(36) NOT NULL,
    `channel_code` VARCHAR(50),
    `status` ENUM('PENDING', 'CONFIRMED', 'PAID', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `subtotal_amount` DECIMAL(15,2) NOT NULL DEFAULT 0 CHECK (`subtotal_amount` >= 0),
    `discount_amount` DECIMAL(15,2) NOT NULL DEFAULT 0 CHECK (`discount_amount` >= 0),
    `tax_amount` DECIMAL(15,2) NOT NULL DEFAULT 0 CHECK (`tax_amount` >= 0),
    `final_amount` DECIMAL(15,2) NOT NULL DEFAULT 0 CHECK (`final_amount` >= 0),
    `paid_amount` DECIMAL(15,2) DEFAULT 0 CHECK (`paid_amount` >= 0),
    `currency` VARCHAR(10) DEFAULT 'VND',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `confirmed_at` DATETIME,
    `completed_at` DATETIME,
    `cancelled_at` DATETIME,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`salesperson_id`) REFERENCES `staff_profiles`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    
    INDEX `idx_orders_status_created` (`status`, `created_at` DESC),
    INDEX `idx_orders_store_time` (`store_id`, `created_at` DESC),
    INDEX `idx_orders_customer_time` (`customer_id`, `created_at` DESC)
);

CREATE TABLE `order_items` (
    `id` CHAR(36) PRIMARY KEY,
    `order_id` CHAR(36) NOT NULL,
    `product_id` CHAR(36) NOT NULL,
    `quantity` INT NOT NULL CHECK (`quantity` > 0),
    `unit_price` DECIMAL(15,2) NOT NULL CHECK (`unit_price` >= 0),
    `discount_amount` DECIMAL(15,2) NOT NULL DEFAULT 0 CHECK (`discount_amount` >= 0),
    `tax_amount` DECIMAL(15,2) NOT NULL DEFAULT 0 CHECK (`tax_amount` >= 0),
    `line_total` DECIMAL(15,2) NOT NULL,
    `product_name_snapshot` VARCHAR(255),
    `product_code_snapshot` VARCHAR(50),
    `product_barcode_snapshot` VARCHAR(100),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    UNIQUE KEY `uk_order_product` (`order_id`, `product_id`),
    CHECK (`line_total` = `unit_price` * `quantity` - `discount_amount` + `tax_amount`),
    
    FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT,

    INDEX `idx_order_items_product` (`product_id`)
);

CREATE TABLE `payments` (
    `id` CHAR(36) PRIMARY KEY,
    `order_id` CHAR(36) NOT NULL,
    `payment_method_code` ENUM('CASH', 'VNPAY', 'MOMO', 'CARD') NOT NULL,
    `amount` DECIMAL(15,2) NOT NULL CHECK (`amount` >= 0),
    `currency` VARCHAR(10) DEFAULT 'VND',
    `status` ENUM('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    `transaction_ref` VARCHAR(255) UNIQUE,
    `paid_at` DATETIME,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX `idx_payments_order` (`order_id`),
    INDEX `idx_payments_status_time` (`status`, `created_at` DESC)
);

-- ==========================================
-- PROMOTION
-- ==========================================

CREATE TABLE `promotion_campaigns` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `campaign_type` ENUM('FLASH_SALE', 'GIVEAWAY', 'COMBO_DEAL') NOT NULL,
    `description` TEXT,
    `status` ENUM('DRAFT', 'ACTIVE', 'INACTIVE', 'PAUSED') NOT NULL DEFAULT 'DRAFT',
    `priority` INT DEFAULT 0,
    `is_stackable` TINYINT(1) DEFAULT 0,
    `start_at` DATETIME NOT NULL,
    `end_at` DATETIME NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    CHECK (`end_at` > `start_at`),
    
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    
    INDEX `idx_prom_campaigns_active_lookup` (`status`, `start_at`, `end_at`)
);

CREATE TABLE `promotion_rules` (
    `id` CHAR(36) PRIMARY KEY,
    `campaign_id` CHAR(36) NOT NULL,
    `rule_type` VARCHAR(100),
    `min_order_amount` DECIMAL(15,2) DEFAULT 0,
    `min_qty` INT DEFAULT 0 CHECK (`min_qty` >= 0),
    `customer_segment_id` CHAR(36),
    `channel_code` VARCHAR(50),
    `payment_method_code` ENUM('CASH', 'VNPAY', 'MOMO', 'CARD'),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    FOREIGN KEY (`campaign_id`) REFERENCES `promotion_campaigns`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`customer_segment_id`) REFERENCES `customer_segments`(`id`) ON DELETE SET NULL,

    INDEX `idx_prom_rules_campaign` (`campaign_id`)
);

CREATE TABLE `promotion_targets` (
    `id` CHAR(36) PRIMARY KEY,
    `campaign_id` CHAR(36) NOT NULL,
    `target_type` ENUM('STORE', 'CATEGORY', 'PRODUCT') NOT NULL,
    `store_id` CHAR(36),
    `category_id` CHAR(36),
    `product_id` CHAR(36),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    FOREIGN KEY (`campaign_id`) REFERENCES `promotion_campaigns`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,

    INDEX `idx_prom_targets_store` (`store_id`),
    INDEX `idx_prom_targets_product` (`product_id`),
    INDEX `idx_prom_targets_category` (`category_id`)
);

CREATE TABLE `promotion_benefits` (
    `id` CHAR(36) PRIMARY KEY,
    `campaign_id` CHAR(36) NOT NULL,
    `benefit_type` ENUM('DISCOUNT', 'GIFT') NOT NULL,
    `discount_type` ENUM('PERCENT', 'FIXED_AMOUNT'),
    `discount_value` DECIMAL(15,2) DEFAULT 0 CHECK (`discount_value` >= 0),
    `max_discount_amount` DECIMAL(15,2) DEFAULT 0 CHECK (`max_discount_amount` >= 0),
    `free_product_id` CHAR(36),
    `free_qty` INT DEFAULT 0 CHECK (`free_qty` >= 0),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    FOREIGN KEY (`campaign_id`) REFERENCES `promotion_campaigns`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`free_product_id`) REFERENCES `products`(`id`) ON DELETE SET NULL,

    INDEX `idx_prom_benefits_campaign` (`campaign_id`)
);

CREATE TABLE `promotion_usages` (
    `id` CHAR(36) PRIMARY KEY,
    `campaign_id` CHAR(36) NOT NULL,
    `order_id` CHAR(36) NOT NULL,
    `customer_id` CHAR(36),
    `discount_amount` DECIMAL(15,2) NOT NULL DEFAULT 0,
    `used_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    FOREIGN KEY (`campaign_id`) REFERENCES `promotion_campaigns`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE SET NULL,

    INDEX `idx_prom_usages_campaign` (`campaign_id`),
    INDEX `idx_prom_usages_customer` (`customer_id`),
    INDEX `idx_prom_usages_order` (`order_id`)
);

-- ==========================================
-- MEDIA
-- ==========================================

CREATE TABLE `media` (
    `id` CHAR(36) PRIMARY KEY,
    `url` VARCHAR(2048) NOT NULL,
    `storage_key` VARCHAR(255),
    `provider` ENUM('LOCAL', 'AWS_S3', 'CLOUDINARY') NOT NULL,
    `resource_type` ENUM('IMAGE', 'VIDEO', 'FILE') NOT NULL,
    `format` VARCHAR(50),
    `mime_type` VARCHAR(100),
    `size` INT,
    `status` ENUM('PENDING', 'ACTIVE', 'DELETED') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX `idx_media_type_status` (`resource_type`, `status`)
);

CREATE TABLE `product_media` (
    `id` CHAR(36) PRIMARY KEY,
    `product_id` CHAR(36) NOT NULL,
    `media_id` CHAR(36) NOT NULL,
    `sort_order` INT DEFAULT 0 CHECK (`sort_order` >= 0),
    `is_thumbnail` TINYINT(1) DEFAULT 0,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`media_id`) REFERENCES `media`(`id`) ON DELETE CASCADE,

    INDEX `idx_product_media_lookup` (`product_id`, `sort_order` ASC)
);

-- ==========================================
-- PURCHASING
-- ==========================================

CREATE TABLE `suppliers` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `tax_code` VARCHAR(50),
    `contact_name` VARCHAR(255),
    `phone` VARCHAR(50) UNIQUE,
    `email` VARCHAR(255) UNIQUE,
    `address_line` VARCHAR(255),
    `ward` VARCHAR(100),
    `district` VARCHAR(100),
    `province` VARCHAR(100),
    `status` ENUM('ACTIVE', 'INACTIVE', 'BLACKLISTED') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    
    INDEX `idx_suppliers_status` (`status`),
    FULLTEXT INDEX `ft_suppliers_name` (`name`, `contact_name`)
);

CREATE TABLE `purchase_orders` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,       -- Mã đơn (PO-20260526-0001)
    `supplier_id` CHAR(36) NOT NULL,          -- Liên kết NCC
    `store_id` CHAR(36) NOT NULL,             -- Kho/Cửa hàng nhận hàng
    
    -- Trạng thái & Quy trình
    `status` ENUM('DRAFT', 'ORDERED', 'PARTIALLY_RECEIVED', 'COMPLETED', 'CANCELLED', 'RETURNED') DEFAULT 'DRAFT',
    `order_date` DATE NOT NULL,               -- Ngày ký đơn
    `expected_delivery_date` DATE,            -- Ngày dự kiến hàng về
    `received_at` DATETIME,                   -- Ngày hoàn tất nhập kho
    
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
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    CONSTRAINT `fk_po_supplier` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_po_store` FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_po_created_by` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_po_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    
    CONSTRAINT `chk_po_delivery_date` CHECK (`expected_delivery_date` IS NULL OR `expected_delivery_date` >= `order_date`),
    
    INDEX `idx_po_supplier_date` (`supplier_id`, `order_date` DESC),
    INDEX `idx_po_store_date` (`store_id`, `order_date` DESC),
    INDEX `idx_po_status_date` (`status`, `order_date` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `purchase_order_items` (
    `id` CHAR(36) PRIMARY KEY,
    `purchase_order_id` CHAR(36) NOT NULL,
    `variant_id` CHAR(36) NOT NULL,
    
    -- Snapshot: Luôn lưu lại thông tin tại thời điểm mua (bắt buộc)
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
    
    CONSTRAINT `fk_poi_purchase_order` FOREIGN KEY (`purchase_order_id`) REFERENCES `purchase_orders`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_poi_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE RESTRICT,
    
    INDEX `idx_poi_variant` (`variant_id`),
    INDEX `idx_poi_order` (`purchase_order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- COST
-- ==========================================

CREATE TABLE `inventory_cost_layers` (
    `id` CHAR(36) PRIMARY KEY,
    `store_id` CHAR(36) NOT NULL,
    `product_id` CHAR(36) NOT NULL,
    `original_qty` INT NOT NULL CHECK (`original_qty` > 0),
    `remaining_qty` INT NOT NULL CHECK (`remaining_qty` >= 0),
    `unit_cost` DECIMAL(15,2) NOT NULL CHECK (`unit_cost` >= 0),
    `total_cost` DECIMAL(15,2) GENERATED ALWAYS AS (`original_qty` * `unit_cost`) STORED,
    `source_type` ENUM('PURCHASE_ORDER', 'TRANSFER_IN', 'ADJUSTMENT'),
    `source_id` CHAR(36),
    `received_at` DATETIME NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,

    INDEX `idx_cost_layers_fifo` (`store_id`, `product_id`, `remaining_qty`, `received_at` ASC),
    INDEX `idx_cost_layers_source` (`source_type`, `source_id`)
);

CREATE TABLE `inventory_issues` (
    `id` CHAR(36) PRIMARY KEY,
    `order_item_id` CHAR(36) NOT NULL,
    `cost_layer_id` CHAR(36) NOT NULL,
    `quantity` INT NOT NULL,
    `unit_cost` DECIMAL(15,2) NOT NULL,
    `total_cost` DECIMAL(15,2) NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    FOREIGN KEY (`order_item_id`) REFERENCES `order_items`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`cost_layer_id`) REFERENCES `inventory_cost_layers`(`id`) ON DELETE CASCADE,

    INDEX `idx_inv_issues_order_item` (`order_item_id`),
    INDEX `idx_inv_issues_cost_layer` (`cost_layer_id`)
);

-- ==========================================
-- INTERNAL TRANSFER
-- ==========================================

CREATE TABLE `stock_transfers` (
    `id` CHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `from_store_id` CHAR(36) NOT NULL,
    `to_store_id` CHAR(36) NOT NULL,
    `status` ENUM('DRAFT', 'SHIPPING', 'RECEIVED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    `shipped_at` DATETIME,
    `received_at` DATETIME,
    `note` TEXT,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    CHECK (`received_at` IS NULL OR `received_at` >= `shipped_at`),
    
    FOREIGN KEY (`from_store_id`) REFERENCES `stores`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`to_store_id`) REFERENCES `stores`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    
    INDEX `idx_transfers_from_status` (`from_store_id`, `status`, `created_at` DESC),
    INDEX `idx_transfers_to_status` (`to_store_id`, `status`, `created_at` DESC)
);

CREATE TABLE `stock_transfer_items` (
    `id` CHAR(36) PRIMARY KEY,
    `transfer_id` CHAR(36) NOT NULL,
    `product_id` CHAR(36) NOT NULL,
    `requested_qty` INT NOT NULL CHECK (`requested_qty` > 0),
    `sent_qty` INT CHECK (`sent_qty` >= 0),
    `received_qty` INT CHECK (`received_qty` >= 0 AND `received_qty` <= `sent_qty`),
    `note` TEXT,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    FOREIGN KEY (`transfer_id`) REFERENCES `stock_transfers`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT,

    INDEX `idx_st_items_product` (`product_id`)
);

-- ==========================================
-- HOUR
-- ==========================================

CREATE TABLE `store_operating_hours` (
    `id` CHAR(36) PRIMARY KEY,
    `store_id` CHAR(36) NOT NULL,
    `day_of_week` TINYINT NOT NULL,
    `open_time` TIME NOT NULL,
    `close_time` TIME NOT NULL,
    `valid_from` DATETIME NOT NULL,
    `valid_to` DATETIME,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    CHECK (`open_time` < `close_time`),
    CHECK (`valid_to` IS NULL OR `valid_from` < `valid_to`),
    
    FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE,

    INDEX `idx_op_hours_lookup` (`store_id`, `day_of_week`, `valid_from`, `valid_to`)
);

CREATE TABLE `store_special_hours` (
    `id` CHAR(36) PRIMARY KEY,
    `store_id` CHAR(36) NOT NULL,
    `specific_date` DATE NOT NULL,
    `open_time` TIME,
    `close_time` TIME,
    `is_closed` TINYINT(1) DEFAULT 0,
    `reason` VARCHAR(255),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` CHAR(36),
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `updated_by` CHAR(36),
    
    CHECK (`close_time` IS NULL OR `open_time` < `close_time`),
    
    FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE,

    INDEX `idx_special_hours_lookup` (`store_id`, `specific_date`)
);