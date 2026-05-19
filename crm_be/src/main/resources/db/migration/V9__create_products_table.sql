CREATE TABLE `products` (
    `id` VARCHAR(36) PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `barcode` VARCHAR(100) UNIQUE,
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

CREATE TABLE `product_media` (
    `id` VARCHAR(36) PRIMARY KEY,
    `product_id` VARCHAR(36) NOT NULL,
    `media_id` VARCHAR(36) NOT NULL,
    `sort_order` INT DEFAULT 0 CHECK (`sort_order` >= 0),
    `is_thumbnail` TINYINT(1) DEFAULT 0,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` VARCHAR(36),

    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`media_id`) REFERENCES `media`(`id`) ON DELETE CASCADE,

    INDEX idx_product_media_lookup (`product_id`, `sort_order` ASC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
