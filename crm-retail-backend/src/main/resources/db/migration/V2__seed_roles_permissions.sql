-- V2: Seed roles and permissions

-- Roles
INSERT INTO roles (code, name, description) VALUES
('ADMIN', 'Administrator', 'Full system access'),
('STAFF', 'Staff', 'Standard staff access');

-- Permissions
INSERT INTO permissions (code, name) VALUES
('dashboard:view',          'View Dashboard'),
('customer:view',           'View Customers'),
('customer:create',         'Create Customer'),
('customer:update',         'Update Customer'),
('customer:change_status',  'Change Customer Status'),
('customer:delete',         'Delete Customer'),
('product:view',            'View Products'),
('product:create',          'Create Product'),
('product:update',          'Update Product'),
('product:change_status',   'Change Product Status'),
('product:delete',          'Delete Product'),
('category:view',           'View Categories'),
('category:create',         'Create Category'),
('category:update',         'Update Category'),
('order:view',              'View Orders'),
('order:create',            'Create Order'),
('order:update',            'Update Order'),
('order:confirm',           'Confirm Order'),
('order:pay',               'Mark Order as Paid'),
('order:cancel',            'Cancel Order'),
('promotion:view',          'View Promotions'),
('promotion:create',        'Create Promotion'),
('promotion:update',        'Update Promotion'),
('promotion:change_status', 'Change Promotion Status'),
('user:view',               'View Users'),
('user:create',             'Create User'),
('user:update',             'Update User'),
('user:change_status',      'Change User Status'),
('role:view',               'View Roles'),
('permission:view',         'View Permissions');

-- ADMIN: all permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p WHERE r.code = 'ADMIN';

-- STAFF: limited permissions per roadmap
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.code IN (
    'dashboard:view',
    'customer:view', 'customer:create', 'customer:update',
    'product:view',
    'category:view',
    'order:view', 'order:create', 'order:confirm',
    'promotion:view'
)
WHERE r.code = 'STAFF';
