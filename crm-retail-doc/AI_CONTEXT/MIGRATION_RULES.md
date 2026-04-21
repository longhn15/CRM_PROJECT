# MIGRATION_RULES.md — Database Migration (Flyway)

> Đọc file này mỗi khi cần thêm hoặc sửa schema database.

---

## Naming convention file migration

```
V{version}__{description}.sql

Ví dụ:
V1__create_users_table.sql
V2__create_orders_table.sql
V3__add_phone_to_users.sql
V4__create_idx_orders_user_id.sql
```

- `{version}`: số tăng dần, không được trùng.
- `{description}`: snake_case, mô tả ngắn gọn nội dung migration.
- **Không bao giờ sửa file migration đã commit** — chỉ tạo file migration mới để sửa.

---

## Vị trí file

```
backend/src/main/resources/db/migration/
├── V1__create_users_table.sql
├── V2__create_orders_table.sql
└── ...
```

---

## Template migration chuẩn

### Tạo bảng mới

```sql
-- V1__create_users_table.sql
CREATE TABLE users (
    id         CHAR(36)         NOT NULL,              -- UUID, generate ở application layer
    full_name  VARCHAR(100)     NOT NULL,
    email      VARCHAR(150)     NOT NULL,
    password   VARCHAR(255)     NOT NULL,
    is_active  TINYINT(1)       NOT NULL DEFAULT 1,
    created_at DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    INDEX idx_users_full_name (full_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### Thêm cột

```sql
-- V3__add_phone_to_users.sql
ALTER TABLE users
    ADD COLUMN phone VARCHAR(20) NULL AFTER email;
```

### Thêm index

```sql
-- V4__create_idx_orders_user_id.sql
ALTER TABLE orders
    ADD INDEX idx_orders_user_id (user_id);
```

### Thêm foreign key

```sql
-- V5__add_fk_orders_users.sql
ALTER TABLE orders
    ADD CONSTRAINT fk_orders_user_id
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE RESTRICT ON UPDATE CASCADE;
```

### Thêm dữ liệu mặc định (seed data)

```sql
-- V6__seed_roles.sql
-- UUID generate sẵn để seed data có giá trị cố định, dễ tham chiếu ở migration sau
INSERT INTO roles (id, name, description, created_at, updated_at) VALUES
    ('11111111-1111-1111-1111-111111111111', 'ROLE_ADMIN', 'Administrator', NOW(), NOW()),
    ('22222222-2222-2222-2222-222222222222', 'ROLE_USER',  'Regular user',  NOW(), NOW());
```

---

## Quy tắc bắt buộc

1. **ID dùng `CHAR(36)` UUID** — không dùng `BIGINT AUTO_INCREMENT`. UUID generate ở application layer (Java `@UuidGenerator`), không dùng `UUID()` của MySQL.
2. **Không DROP COLUMN / DROP TABLE** mà không có kế hoạch rollback rõ ràng và được review.
3. **Luôn NULL hoặc có DEFAULT** khi thêm cột vào bảng đang có data (tránh lock bảng).
4. **Không đổi tên cột** — tạo cột mới, migrate data, xóa cột cũ (3 migration riêng biệt).
5. **Charset bắt buộc**: `utf8mb4 COLLATE utf8mb4_unicode_ci` cho mọi bảng chứa text.
6. **Engine**: `InnoDB` cho mọi bảng (hỗ trợ transaction và FK).
7. Test migration trên môi trường dev trước khi merge.

---

## Cấu hình Flyway 

spring:
  flyway:
    enabled: true
    locations: classpath:db/migration
    baseline-on-migrate: true
    validate-on-migrate: true
