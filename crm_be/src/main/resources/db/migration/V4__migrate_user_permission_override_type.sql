-- Migration: Migrate user_permissions.is_allowed to override_type enum
-- Version: V4
-- Description: Replace Boolean is_allowed with OverrideType enum (ALLOW/DENY/INHERIT)

-- Step 1: Add new override_type column
ALTER TABLE user_permissions ADD COLUMN override_type VARCHAR(20) NOT NULL DEFAULT 'INHERIT' COMMENT 'Kiểu ghi đè quyền: ALLOW, DENY, INHERIT';

-- Step 2: Migrate existing data
-- true -> ALLOW, false -> DENY
UPDATE user_permissions SET override_type = 'ALLOW' WHERE is_allowed = true;
UPDATE user_permissions SET override_type = 'DENY' WHERE is_allowed = false;

-- Step 3: Drop old column
ALTER TABLE user_permissions DROP COLUMN is_allowed;

-- Step 4: Add constraint for enum values
ALTER TABLE user_permissions ADD CONSTRAINT chk_override_type CHECK (override_type IN ('ALLOW', 'DENY', 'INHERIT'));