-- V3: Seed default admin user
-- Password: Admin@123 (BCrypt hash generated with strength 10)
-- IMPORTANT: Change this password immediately after first login in production!
INSERT INTO users (username, password_hash, full_name, email, role_id, status)
SELECT 'admin',
       '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi',
       'System Administrator',
       'admin@crmretail.com',
       r.id,
       'ACTIVE'
FROM roles r WHERE r.code = 'ADMIN';
