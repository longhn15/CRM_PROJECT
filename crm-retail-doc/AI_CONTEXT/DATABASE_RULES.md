# DATABASE_RULES.md — MySQL Conventions

> Đọc file này khi thiết kế bảng, viết query, hoặc thêm migration mới.

---

## Naming conventions

| Thành phần  | Convention                     | Ví dụ                          |
|-------------|--------------------------------|--------------------------------|
| Table name  | snake_case, số nhiều           | `users`, `order_items`         |
| Column name | snake_case                     | `full_name`, `created_at`      |
| Primary key | `id` (CHAR(36), UUID)          | `id`                           |
| Foreign key | `{table_singular}_id`          | `user_id`, `order_id`          |
| Index name  | `idx_{table}_{col}`            | `idx_users_email`              |
| Unique      | `uq_{table}_{col}`             | `uq_users_email`               |

---

## Column chuẩn bắt buộc cho mọi bảng

```sql
id         CHAR(36)     NOT NULL PRIMARY KEY,          -- UUID, generate ở application layer
created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
```

Có thể thêm `deleted_at DATETIME NULL DEFAULT NULL` nếu dùng soft delete.

**Quy tắc UUID:**
- UUID được **generate ở application layer** (Java), không dùng `UUID()` của MySQL.
- Lưu dưới dạng `CHAR(36)` — readable, dễ debug, đánh đổi chút storage so với `BINARY(16)`.
- Không dùng `AUTO_INCREMENT` — không có bảng nào dùng integer sequence làm PK.

---

## Kiểu dữ liệu ưu tiên

| Dữ liệu          | MySQL type         | Ghi chú                                      |
|------------------|--------------------|----------------------------------------------|
| ID               | `CHAR(36)`         | UUID string, không dùng BIGINT AUTO_INCREMENT |
| Tên, text ngắn   | `VARCHAR(n)`       | Khai báo rõ n                                |
| Text dài         | `TEXT`             | Không fulltext search mặc định               |
| Số thực (tiền)   | `DECIMAL(15, 2)`   | Không dùng FLOAT/DOUBLE                      |
| Boolean          | `TINYINT(1)`       | 0 = false, 1 = true                          |
| Ngày giờ         | `DATETIME`         | Lưu UTC, convert ở app layer                 |
| Enum             | `VARCHAR` + CHECK  | Không dùng MySQL ENUM type                   |
| JSON             | `JSON`             | MySQL 5.7.8+                                 |

---

## Index strategy

```sql
-- Luôn index foreign key
ALTER TABLE order_items ADD INDEX idx_order_items_order_id (order_id);
ALTER TABLE order_items ADD INDEX idx_order_items_product_id (product_id);

-- Index column thường dùng trong WHERE
ALTER TABLE users ADD UNIQUE INDEX uq_users_email (email);

-- Composite index: thứ tự cột quan trọng (cột selective nhất đứng trước)
ALTER TABLE orders ADD INDEX idx_orders_user_status (user_id, status);
```

> **Lưu ý với UUID:** CHAR(36) PK không tăng tuần tự nên InnoDB clustered index sẽ bị phân mảnh nhiều hơn INT. Cân nhắc dùng `idx_` trên các cột sort/filter thường xuyên để bù lại.

---

## Soft delete

Nếu dùng soft delete, thêm `deleted_at DATETIME NULL DEFAULT NULL`.

- Query luôn filter `WHERE deleted_at IS NULL`.
- Dùng Spring Data JPA `@SQLRestriction("deleted_at IS NULL")` trên Entity (Spring Boot 3.x).
- Không dùng `@Where` — đã deprecated từ Hibernate 6.

---

## Query guidelines

- Không `SELECT *` trong code production — khai báo rõ cột cần lấy.
- Pagination bắt buộc cho mọi query trả danh sách.
- Tránh N+1 query — dùng `JOIN FETCH` hoặc `@EntityGraph` trong JPA.
- Không viết business logic trong stored procedure — để ở service layer.

---

## Entity Java — UUID mapping

```java
// entity/User.java
@Entity
@Table(name = "users")
@Getter @Setter @Builder
@NoArgsConstructor @AllArgsConstructor
public class User {

    @Id
    @UuidGenerator                          // Hibernate 6 — tự generate UUID khi persist
    @Column(name = "id", length = 36, updatable = false, nullable = false)
    private String id;

    @Column(name = "full_name", nullable = false, length = 100)
    private String fullName;

    @Column(unique = true, nullable = false, length = 150)
    private String email;

    @Column(name = "created_at", updatable = false)
    @CreationTimestamp
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
```

**Quan hệ với bảng khác — foreign key cũng là CHAR(36):**

```java
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "user_id", nullable = false)
private User user;
```

---

## Migration mẫu

```sql
-- V1__create_users_table.sql
CREATE TABLE users (
    id         CHAR(36)     NOT NULL,
    full_name  VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL,
    password   VARCHAR(255) NOT NULL,
    is_active  TINYINT(1)   NOT NULL DEFAULT 1,
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE INDEX uq_users_email (email)
);

-- V2__create_orders_table.sql
CREATE TABLE orders (
    id         CHAR(36)       NOT NULL,
    user_id    CHAR(36)       NOT NULL,
    status     VARCHAR(50)    NOT NULL DEFAULT 'PENDING',
    total      DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    created_at DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    INDEX idx_orders_user_id (user_id),
    INDEX idx_orders_user_status (user_id, status),
    CONSTRAINT fk_orders_user_id FOREIGN KEY (user_id) REFERENCES users (id)
);
```
