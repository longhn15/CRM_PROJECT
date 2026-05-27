-- V2__add_soft_delete_to_attribute_types.sql
-- Add auditing and soft delete columns to attribute_types table

ALTER TABLE `attribute_types`
ADD COLUMN `created_by` VARCHAR(36) NULL,
ADD COLUMN `updated_at` DATETIME NULL,
ADD COLUMN `updated_by` VARCHAR(36) NULL,
ADD COLUMN `deleted_at` DATETIME NULL,
ADD COLUMN `deleted_by` VARCHAR(36) NULL;
