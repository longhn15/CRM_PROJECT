-- V2__create_department_and_update_staff_profile.sql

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

ALTER TABLE staff_profiles
ADD COLUMN dob DATE NULL,
ADD COLUMN address VARCHAR(500) NULL,
ADD COLUMN position VARCHAR(255) NULL,
ADD COLUMN department_id VARCHAR(36) NULL,
ADD COLUMN joining_date DATE NULL,
ADD COLUMN deleted_at DATETIME NULL,
ADD COLUMN deleted_by VARCHAR(36) NULL,
ADD CONSTRAINT fk_staff_department_id FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL;
