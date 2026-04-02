# CRM Retail System Blueprint
Phiên bản: v3  
Tech stack:
- Frontend: React + TypeScript + Vite
- Backend: Java Spring Boot
- Database: MySQL
- Auth: JWT + Refresh Token
- Authorization: RBAC (Role Based Access Control)

---

# 1. Mục tiêu hệ thống

Xây dựng một hệ thống CRM-Retail mô phỏng sát môi trường đi làm thực tế, nhằm:
- Học cách phân tích nghiệp vụ
- Học cách thiết kế database chuẩn
- Học cách tổ chức source code Frontend / Backend chuyên nghiệp
- Học mô hình phân quyền bằng JWT + RBAC
- Làm quen quy trình phát triển kiểu SDD

Phạm vi V1:
- Customer Management
- Product Management
- Order Management
- Promotion cơ bản
- Dashboard đơn giản
- Role cơ bản: Admin / Staff

---

# 2. Kiến trúc tổng thể

## 2.1 Kiến trúc hệ thống
Hệ thống gồm 3 phần chính:
- Client App: React + TypeScript + Vite
- API Server: Spring Boot REST API
- Database: MySQL

## 2.2 Luồng tổng quát
1. Người dùng đăng nhập qua frontend
2. Backend xác thực tài khoản
3. Backend trả về access token + refresh token
4. Frontend lưu token phù hợp
5. Mỗi request gửi access token qua Authorization header
6. Backend kiểm tra JWT + permission
7. Nếu access token hết hạn, frontend gọi refresh token để lấy access token mới

## 2.3 Chuẩn kiến trúc
- Frontend theo feature-based structure
- Backend theo module-based clean layering
- DB chuẩn hóa tới mức phù hợp production
- Dùng migration để quản lý schema
- Tách rõ authentication, authorization, business logic, persistence

---

# 3. Phân quyền và bảo mật

# 3.1 Authentication
Dùng JWT:
- Access Token: sống ngắn, ví dụ 15 phút
- Refresh Token: sống dài hơn, ví dụ 7 ngày

## 3.2 Authorization
Áp dụng RBAC:
- User có 1 role
- Role có nhiều permission
- Mỗi API hoặc action cần kiểm tra permission

## 3.3 Role cơ bản
- Admin
- Staff

## 3.4 Ví dụ permission
- customer:view
- customer:create
- customer:update
- customer:delete
- product:view
- product:create
- product:update
- product:delete
- order:view
- order:create
- order:update_status
- promotion:view
- promotion:create
- promotion:update
- dashboard:view
- user:view
- user:create
- user:update
- role:view

## 3.5 Quy tắc phân quyền
### Admin
- Toàn quyền hệ thống
- Quản lý user, role, permission
- Quản lý khuyến mãi
- Xem dashboard tổng quan
- Xem toàn bộ customer, order, product

### Staff
- Đăng nhập
- Xem / tạo / cập nhật customer
- Xem sản phẩm
- Tạo đơn hàng
- Xem danh sách order
- Không được quản lý user/role
- Không được xóa dữ liệu nhạy cảm nếu không có permission

## 3.6 Security best practices
- Mật khẩu hash bằng BCrypt
- Không lưu plain text password
- Token ký bằng secret mạnh hoặc RSA key
- Validate input ở cả FE và BE
- Dùng HTTPS ở môi trường thật
- Có cơ chế revoke refresh token
- Audit các action quan trọng

---

# 4. Nghiệp vụ chi tiết

# 4.1 Customer Management

## 4.1.1 Mục tiêu
Quản lý thông tin khách hàng để:
- theo dõi hồ sơ khách
- theo dõi lịch sử mua hàng
- phục vụ chăm sóc khách hàng
- phục vụ marketing và khuyến mãi

## 4.1.2 Thông tin customer
- Mã khách hàng
- Họ tên
- Số điện thoại
- Email
- Giới tính
- Ngày sinh
- Địa chỉ
- Trạng thái
- Ngày tạo
- Người tạo

## 4.1.3 Chức năng
- Tạo khách hàng mới
- Cập nhật thông tin khách hàng
- Xem chi tiết khách hàng
- Tìm kiếm theo tên / phone / email
- Lọc theo trạng thái
- Xem lịch sử đơn hàng
- Soft delete hoặc inactive customer

## 4.1.4 Business rules
- Phone là unique nếu có nhập
- Email là unique nếu có nhập
- Không cho tạo customer trùng hoàn toàn phone hoặc email
- Một customer có thể có nhiều đơn hàng
- Không xóa cứng customer đã phát sinh order
- Customer inactive vẫn có thể xem lịch sử nhưng không ưu tiên khi chọn tạo order mới

## 4.1.5 Use cases
### UC-CUS-01: Tạo khách hàng
Input:
- fullName
- phone
- email
- gender
- dateOfBirth
- address

Flow:
1. Staff/Admin nhập thông tin
2. FE validate format
3. BE kiểm tra trùng phone/email
4. Lưu customer
5. Trả kết quả thành công

### UC-CUS-02: Cập nhật khách hàng
Flow:
1. Mở màn hình chi tiết
2. Sửa thông tin
3. Kiểm tra trùng dữ liệu quan trọng
4. Lưu lại
5. Ghi audit log nếu cần

### UC-CUS-03: Xem lịch sử mua hàng
Flow:
1. Chọn customer
2. Hệ thống hiển thị danh sách order
3. Có thể xem tổng số đơn, tổng chi tiêu, đơn gần nhất

---

# 4.2 Product Management

## 4.2.1 Mục tiêu
Quản lý danh mục hàng hóa phục vụ bán lẻ.

## 4.2.2 Thông tin sản phẩm
- Mã sản phẩm
- SKU
- Tên sản phẩm
- Danh mục
- Giá bán
- Giá vốn
- Mô tả
- Trạng thái
- Tồn kho
- Ảnh đại diện
- Ngày tạo / cập nhật

## 4.2.3 Chức năng
- Tạo sản phẩm
- Cập nhật sản phẩm
- Xem danh sách sản phẩm
- Tìm kiếm theo tên / SKU
- Lọc theo category / status
- Cập nhật giá
- Quản lý trạng thái active/inactive

## 4.2.4 Business rules
- SKU unique
- Giá bán >= 0
- Giá vốn >= 0
- Không cho xóa cứng sản phẩm đã từng xuất hiện trong order
- Giá sản phẩm hiện tại không được làm thay đổi dữ liệu order cũ
- Tại thời điểm tạo order phải snapshot giá vào order_item.unit_price

## 4.2.5 Use cases
### UC-PRO-01: Tạo sản phẩm
- Nhập tên, SKU, category, giá bán, giá vốn, tồn kho, mô tả
- Validate dữ liệu
- Lưu DB

### UC-PRO-02: Cập nhật giá
- Chỉ user có permission product:update
- Lịch sử order cũ không đổi
- Giá mới chỉ áp dụng cho order mới

### UC-PRO-03: Inactive sản phẩm
- Sản phẩm inactive không được chọn trong màn tạo order
- Vẫn hiển thị được trong order cũ

---

# 4.3 Order Management

## 4.3.1 Mục tiêu
Quản lý vòng đời đơn hàng.

## 4.3.2 Thông tin đơn hàng
- Mã đơn hàng
- Khách hàng
- Nhân viên tạo đơn
- Ngày đặt hàng
- Trạng thái
- Tổng tiền trước giảm
- Số tiền giảm
- Tổng tiền sau giảm
- Ghi chú

## 4.3.3 Trạng thái đơn hàng
- DRAFT
- CONFIRMED
- PAID
- CANCELLED

Có thể mở rộng:
- SHIPPING
- COMPLETED
- RETURNED

## 4.3.4 Thành phần order item
- Sản phẩm
- Số lượng
- Đơn giá tại thời điểm mua
- Thành tiền

## 4.3.5 Chức năng
- Tạo đơn hàng
- Thêm / sửa item trước khi confirm
- Áp dụng promotion
- Tính tổng tiền
- Confirm đơn
- Thanh toán
- Hủy đơn
- Xem lịch sử thay đổi trạng thái

## 4.3.6 Business rules quan trọng
- Một order phải có ít nhất 1 item
- quantity > 0
- unit_price lấy từ giá sản phẩm tại thời điểm tạo order
- Sau khi CONFIRMED thì không cho sửa item tùy ý
- Sau khi PAID thì không cho hủy trực tiếp nếu không có policy đặc biệt
- Nếu hủy order sau khi đã giữ stock thì phải hoàn stock
- Promotion phải được snapshot vào order nếu cần lưu vết
- Tổng tiền phải tính từ item, không cho FE tự quyết toàn bộ

## 4.3.7 Công thức
- line_total = quantity * unit_price
- subtotal = sum(line_total)
- discount_amount = theo rule promotion
- total_amount = subtotal - discount_amount
- total_amount >= 0

## 4.3.8 Use case: Tạo đơn hàng
Flow:
1. Chọn customer
2. Chọn sản phẩm
3. Nhập số lượng
4. Hệ thống lấy giá hiện tại
5. Tính line total
6. Tính subtotal
7. Chọn promotion nếu có
8. Backend kiểm tra eligibility
9. Tính discount
10. Tính total_amount
11. Lưu order + order_items
12. Trả chi tiết đơn

## 4.3.9 Use case: Confirm đơn
- Kiểm tra order đang ở DRAFT
- Kiểm tra item hợp lệ
- Kiểm tra dữ liệu customer
- Đổi status sang CONFIRMED
- Ghi history

## 4.3.10 Use case: Hủy đơn
- Chỉ role đủ quyền mới được hủy
- Chỉ cho hủy nếu trạng thái cho phép
- Ghi rõ reason
- Ghi history
- Hoàn stock nếu có cơ chế trừ tồn

---

# 4.4 Promotion Management

## 4.4.1 Mục tiêu
Quản lý khuyến mãi cơ bản cho order.

## 4.4.2 Loại promotion V1
- Percentage discount
- Fixed amount discount

## 4.4.3 Thông tin promotion
- Mã khuyến mãi
- Tên khuyến mãi
- Loại giảm giá
- Giá trị giảm
- Giá trị đơn hàng tối thiểu
- Thời gian bắt đầu
- Thời gian kết thúc
- Trạng thái active/inactive
- Mô tả

## 4.4.4 Chức năng
- Tạo promotion
- Cập nhật promotion
- Xem danh sách
- Tìm kiếm
- Kích hoạt / vô hiệu hóa
- Áp dụng vào order

## 4.4.5 Business rules
- code unique
- discount_type chỉ gồm PERCENT hoặc FIXED
- discount_value > 0
- nếu PERCENT thì discount_value <= 100
- Chỉ promotion active và còn hiệu lực mới áp dụng được
- subtotal phải >= min_order_value nếu cấu hình
- Tại V1 chỉ áp một promotion cho một order
- discount_amount không được vượt quá subtotal

## 4.4.6 Công thức
### PERCENT
discount_amount = subtotal * percent / 100

### FIXED
discount_amount = fixed_value

Sau đó:
- discount_amount = min(discount_amount, subtotal)

## 4.4.7 Use case
- Admin tạo promotion
- Staff chọn promotion khi tạo order
- Backend kiểm tra rule
- Nếu hợp lệ thì tính giảm giá
- Snapshot thông tin giảm giá vào order

---

# 4.5 Dashboard đơn giản

## 4.5.1 Mục tiêu
Cung cấp số liệu nhanh cho Admin.

## 4.5.2 Chỉ số V1
- Tổng số khách hàng
- Tổng số sản phẩm active
- Tổng số đơn hàng
- Doanh thu theo ngày
- Số đơn hôm nay
- Top 5 sản phẩm bán chạy
- Top 5 khách hàng mua nhiều

## 4.5.3 Business rules
- Dashboard chỉ cho role có permission dashboard:view
- Thống kê doanh thu mặc định lấy đơn PAID
- Thống kê theo ngày/tháng phải dùng timezone thống nhất

## 4.5.4 Widget đề xuất
- Tổng khách hàng
- Tổng sản phẩm
- Tổng đơn hàng
- Doanh thu hôm nay
- Biểu đồ doanh thu 7 ngày
- Bảng top sản phẩm

---

# 5. Thiết kế Database MySQL

# 5.1 Danh sách bảng chính
- roles
- permissions
- role_permissions
- users
- refresh_tokens
- customers
- categories
- products
- promotions
- orders
- order_items
- order_status_histories

Có thể mở rộng:
- inventory_transactions
- audit_logs
- addresses
- customer_notes

---

# 5.2 ERD dạng text

roles (1) ---- (n) users  
roles (1) ---- (n) role_permissions ---- (1) permissions  

users (1) ---- (n) orders  
users (1) ---- (n) customers(created_by)  

customers (1) ---- (n) orders  

categories (1) ---- (n) products  

promotions (1) ---- (n) orders  

orders (1) ---- (n) order_items  
products (1) ---- (n) order_items  

orders (1) ---- (n) order_status_histories  
users (1) ---- (n) order_status_histories

---

# 5.3 Database design chi tiết

## 5.3.1 roles
| Column | Type | Note |
|---|---|---|
| id | BIGINT PK | Auto increment |
| code | VARCHAR(50) | Unique |
| name | VARCHAR(100) | |
| description | VARCHAR(255) | |
| created_at | DATETIME | |
| updated_at | DATETIME | |

## 5.3.2 permissions
| Column | Type | Note |
|---|---|---|
| id | BIGINT PK | |
| code | VARCHAR(100) | Unique |
| name | VARCHAR(150) | |
| description | VARCHAR(255) | |
| created_at | DATETIME | |
| updated_at | DATETIME | |

## 5.3.3 role_permissions
| Column | Type | Note |
|---|---|---|
| id | BIGINT PK | |
| role_id | BIGINT FK | roles.id |
| permission_id | BIGINT FK | permissions.id |

Unique:
- (role_id, permission_id)

## 5.3.4 users
| Column | Type | Note |
|---|---|---|
| id | BIGINT PK | |
| username | VARCHAR(100) | Unique |
| password_hash | VARCHAR(255) | |
| full_name | VARCHAR(150) | |
| email | VARCHAR(150) | Unique nullable |
| phone | VARCHAR(20) | Unique nullable |
| role_id | BIGINT FK | roles.id |
| status | VARCHAR(20) | ACTIVE / INACTIVE / LOCKED |
| last_login_at | DATETIME | nullable |
| created_at | DATETIME | |
| updated_at | DATETIME | |

## 5.3.5 refresh_tokens
| Column | Type | Note |
|---|---|---|
| id | BIGINT PK | |
| user_id | BIGINT FK | users.id |
| token | VARCHAR(500) | unique |
| expired_at | DATETIME | |
| revoked | BOOLEAN | |
| created_at | DATETIME | |

## 5.3.6 customers
| Column | Type | Note |
|---|---|---|
| id | BIGINT PK | |
| customer_code | VARCHAR(50) | Unique |
| full_name | VARCHAR(150) | |
| phone | VARCHAR(20) | Unique nullable |
| email | VARCHAR(150) | Unique nullable |
| gender | VARCHAR(10) | nullable |
| date_of_birth | DATE | nullable |
| address | VARCHAR(255) | nullable |
| status | VARCHAR(20) | ACTIVE / INACTIVE |
| created_by | BIGINT FK | users.id |
| created_at | DATETIME | |
| updated_at | DATETIME | |

## 5.3.7 categories
| Column | Type | Note |
|---|---|---|
| id | BIGINT PK | |
| category_code | VARCHAR(50) | Unique |
| name | VARCHAR(150) | |
| description | VARCHAR(255) | nullable |
| status | VARCHAR(20) | ACTIVE / INACTIVE |
| created_at | DATETIME | |
| updated_at | DATETIME | |

## 5.3.8 products
| Column | Type | Note |
|---|---|---|
| id | BIGINT PK | |
| product_code | VARCHAR(50) | Unique |
| sku | VARCHAR(100) | Unique |
| name | VARCHAR(150) | |
| category_id | BIGINT FK | categories.id |
| selling_price | DECIMAL(18,2) | |
| cost_price | DECIMAL(18,2) | |
| stock_quantity | INT | |
| image_url | VARCHAR(255) | nullable |
| description | TEXT | nullable |
| status | VARCHAR(20) | ACTIVE / INACTIVE |
| created_at | DATETIME | |
| updated_at | DATETIME | |

## 5.3.9 promotions
| Column | Type | Note |
|---|---|---|
| id | BIGINT PK | |
| promotion_code | VARCHAR(50) | Unique |
| name | VARCHAR(150) | |
| discount_type | VARCHAR(20) | PERCENT / FIXED |
| discount_value | DECIMAL(18,2) | |
| min_order_value | DECIMAL(18,2) | default 0 |
| start_at | DATETIME | |
| end_at | DATETIME | |
| status | VARCHAR(20) | ACTIVE / INACTIVE |
| description | VARCHAR(255) | nullable |
| created_at | DATETIME | |
| updated_at | DATETIME | |

## 5.3.10 orders
| Column | Type | Note |
|---|---|---|
| id | BIGINT PK | |
| order_code | VARCHAR(50) | Unique |
| customer_id | BIGINT FK | customers.id |
| created_by | BIGINT FK | users.id |
| promotion_id | BIGINT FK | promotions.id nullable |
| status | VARCHAR(20) | DRAFT / CONFIRMED / PAID / CANCELLED |
| subtotal_amount | DECIMAL(18,2) | |
| discount_amount | DECIMAL(18,2) | |
| total_amount | DECIMAL(18,2) | |
| note | VARCHAR(500) | nullable |
| created_at | DATETIME | |
| updated_at | DATETIME | |

## 5.3.11 order_items
| Column | Type | Note |
|---|---|---|
| id | BIGINT PK | |
| order_id | BIGINT FK | orders.id |
| product_id | BIGINT FK | products.id |
| product_name | VARCHAR(150) | snapshot |
| sku | VARCHAR(100) | snapshot |
| quantity | INT | |
| unit_price | DECIMAL(18,2) | snapshot |
| line_total | DECIMAL(18,2) | |

## 5.3.12 order_status_histories
| Column | Type | Note |
|---|---|---|
| id | BIGINT PK | |
| order_id | BIGINT FK | orders.id |
| from_status | VARCHAR(20) | nullable |
| to_status | VARCHAR(20) | |
| changed_by | BIGINT FK | users.id |
| reason | VARCHAR(255) | nullable |
| changed_at | DATETIME | |

---

# 5.4 MySQL DDL mẫu

```sql
CREATE TABLE roles (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE permissions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    description VARCHAR(255),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE role_permissions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    role_id BIGINT NOT NULL,
    permission_id BIGINT NOT NULL,
    CONSTRAINT uq_role_permission UNIQUE (role_id, permission_id),
    CONSTRAINT fk_role_permissions_role FOREIGN KEY (role_id) REFERENCES roles(id),
    CONSTRAINT fk_role_permissions_permission FOREIGN KEY (permission_id) REFERENCES permissions(id)
);

CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE,
    phone VARCHAR(20) UNIQUE,
    role_id BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL,
    last_login_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE refresh_tokens (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    token VARCHAR(500) NOT NULL UNIQUE,
    expired_at DATETIME NOT NULL,
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE customers (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    customer_code VARCHAR(50) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) UNIQUE,
    email VARCHAR(150) UNIQUE,
    gender VARCHAR(10),
    date_of_birth DATE,
    address VARCHAR(255),
    status VARCHAR(20) NOT NULL,
    created_by BIGINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_customers_created_by FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE categories (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    category_code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    description VARCHAR(255),
    status VARCHAR(20) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    product_code VARCHAR(50) NOT NULL UNIQUE,
    sku VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    category_id BIGINT NOT NULL,
    selling_price DECIMAL(18,2) NOT NULL,
    cost_price DECIMAL(18,2) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    image_url VARCHAR(255),
    description TEXT,
    status VARCHAR(20) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE promotions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    promotion_code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    discount_type VARCHAR(20) NOT NULL,
    discount_value DECIMAL(18,2) NOT NULL,
    min_order_value DECIMAL(18,2) NOT NULL DEFAULT 0,
    start_at DATETIME NOT NULL,
    end_at DATETIME NOT NULL,
    status VARCHAR(20) NOT NULL,
    description VARCHAR(255),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE orders (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_code VARCHAR(50) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    created_by BIGINT NOT NULL,
    promotion_id BIGINT NULL,
    status VARCHAR(20) NOT NULL,
    subtotal_amount DECIMAL(18,2) NOT NULL,
    discount_amount DECIMAL(18,2) NOT NULL,
    total_amount DECIMAL(18,2) NOT NULL,
    note VARCHAR(500),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
    CONSTRAINT fk_orders_created_by FOREIGN KEY (created_by) REFERENCES users(id),
    CONSTRAINT fk_orders_promotion FOREIGN KEY (promotion_id) REFERENCES promotions(id)
);

CREATE TABLE order_items (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    product_name VARCHAR(150) NOT NULL,
    sku VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(18,2) NOT NULL,
    line_total DECIMAL(18,2) NOT NULL,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id),
    CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE order_status_histories (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_id BIGINT NOT NULL,
    from_status VARCHAR(20),
    to_status VARCHAR(20) NOT NULL,
    changed_by BIGINT NOT NULL,
    reason VARCHAR(255),
    changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_status_histories_order FOREIGN KEY (order_id) REFERENCES orders(id),
    CONSTRAINT fk_order_status_histories_user FOREIGN KEY (changed_by) REFERENCES users(id)
);
```

---

# 6. API Design cơ bản

# 6.1 Auth APIs
## POST /api/v1/auth/login
Request:
```json
{
  "username": "admin",
  "password": "123456"
}
```

Response:
```json
{
  "accessToken": "jwt_access_token",
  "refreshToken": "jwt_refresh_token",
  "tokenType": "Bearer",
  "expiresIn": 900,
  "user": {
    "id": 1,
    "username": "admin",
    "fullName": "System Admin",
    "role": "ADMIN",
    "permissions": [
      "customer:view",
      "customer:create",
      "dashboard:view"
    ]
  }
}
```

## POST /api/v1/auth/refresh
## POST /api/v1/auth/logout
## GET /api/v1/auth/me

---

# 6.2 Customer APIs
- GET /api/v1/customers
- GET /api/v1/customers/{id}
- POST /api/v1/customers
- PUT /api/v1/customers/{id}
- PATCH /api/v1/customers/{id}/status
- GET /api/v1/customers/{id}/orders

---

# 6.3 Product APIs
- GET /api/v1/products
- GET /api/v1/products/{id}
- POST /api/v1/products
- PUT /api/v1/products/{id}
- PATCH /api/v1/products/{id}/status
- GET /api/v1/categories
- POST /api/v1/categories

---

# 6.4 Order APIs
- GET /api/v1/orders
- GET /api/v1/orders/{id}
- POST /api/v1/orders
- PUT /api/v1/orders/{id}
- PATCH /api/v1/orders/{id}/confirm
- PATCH /api/v1/orders/{id}/pay
- PATCH /api/v1/orders/{id}/cancel
- GET /api/v1/orders/{id}/histories

---

# 6.5 Promotion APIs
- GET /api/v1/promotions
- GET /api/v1/promotions/{id}
- POST /api/v1/promotions
- PUT /api/v1/promotions/{id}
- PATCH /api/v1/promotions/{id}/status
- POST /api/v1/promotions/validate

---

# 6.6 Dashboard APIs
- GET /api/v1/dashboard/summary
- GET /api/v1/dashboard/revenue?from=2026-01-01&to=2026-01-31
- GET /api/v1/dashboard/top-products
- GET /api/v1/dashboard/top-customers

---

# 6.7 User / Role APIs
- GET /api/v1/users
- POST /api/v1/users
- PUT /api/v1/users/{id}
- PATCH /api/v1/users/{id}/status
- GET /api/v1/roles
- GET /api/v1/permissions

---

# 7. Blueprint Backend - Spring Boot

# 7.1 Tech stack đề xuất
- Java 17 hoặc 21
- Spring Boot 3.x
- Spring Web
- Spring Security
- Spring Data JPA
- Validation
- MySQL Driver
- Flyway
- Lombok
- MapStruct
- jjwt hoặc spring security jwt support
- OpenAPI / Swagger
- Logback
- Docker (optional)

---

# 7.2 Cấu trúc thư mục chuyên nghiệp

```text
crm-retail-backend/
├─ src/main/java/com/example/crmretail
│  ├─ CrmRetailApplication.java
│  ├─ config
│  │  ├─ OpenApiConfig.java
│  │  ├─ CorsConfig.java
│  │  ├─ JacksonConfig.java
│  │  └─ JpaConfig.java
│  ├─ security
│  │  ├─ JwtTokenProvider.java
│  │  ├─ JwtAuthenticationFilter.java
│  │  ├─ SecurityConfig.java
│  │  ├─ CustomUserDetailsService.java
│  │  ├─ SecurityUtils.java
│  │  └─ PermissionEvaluatorService.java
│  ├─ common
│  │  ├─ exception
│  │  │  ├─ GlobalExceptionHandler.java
│  │  │  ├─ BusinessException.java
│  │  │  ├─ ResourceNotFoundException.java
│  │  │  └─ UnauthorizedException.java
│  │  ├─ response
│  │  │  ├─ ApiResponse.java
│  │  │  ├─ PageResponse.java
│  │  │  └─ ErrorResponse.java
│  │  ├─ util
│  │  │  ├─ DateTimeUtils.java
│  │  │  ├─ CodeGenerator.java
│  │  │  └─ ValidationUtils.java
│  │  ├─ constant
│  │  │  ├─ SecurityConstants.java
│  │  │  ├─ OrderStatus.java
│  │  │  ├─ UserStatus.java
│  │  │  └─ PromotionType.java
│  │  └─ audit
│  │     └─ AuditService.java
│  ├─ modules
│  │  ├─ auth
│  │  │  ├─ controller
│  │  │  ├─ dto
│  │  │  ├─ service
│  │  │  └─ mapper
│  │  ├─ user
│  │  │  ├─ controller
│  │  │  ├─ dto
│  │  │  ├─ entity
│  │  │  ├─ repository
│  │  │  ├─ service
│  │  │  └─ mapper
│  │  ├─ role
│  │  ├─ customer
│  │  ├─ category
│  │  ├─ product
│  │  ├─ promotion
│  │  ├─ order
│  │  └─ dashboard
│  └─ infrastructure
│     ├─ persistence
│     ├─ external
│     └─ cache
├─ src/main/resources
│  ├─ application.yml
│  ├─ application-dev.yml
│  ├─ application-prod.yml
│  └─ db/migration
│     ├─ V1__init_schema.sql
│     ├─ V2__seed_roles_permissions.sql
│     └─ V3__seed_admin_user.sql
└─ pom.xml
```

---

# 7.3 Cách chia layer trong từng module

Ví dụ module customer:

```text
modules/customer
├─ controller
│  └─ CustomerController.java
├─ dto
│  ├─ request
│  │  ├─ CreateCustomerRequest.java
│  │  └─ UpdateCustomerRequest.java
│  └─ response
│     ├─ CustomerResponse.java
│     └─ CustomerDetailResponse.java
├─ entity
│  └─ Customer.java
├─ repository
│  └─ CustomerRepository.java
├─ service
│  ├─ CustomerService.java
│  └─ impl
│     └─ CustomerServiceImpl.java
└─ mapper
   └─ CustomerMapper.java
```

---

# 7.4 Nguyên tắc backend
- Controller chỉ nhận request/response
- Service xử lý business logic
- Repository truy cập DB
- Mapper chuyển Entity <-> DTO
- Không trả trực tiếp Entity ra ngoài API
- Dùng transaction cho luồng ghi phức tạp
- Dùng global exception handler thống nhất format lỗi

---

# 7.5 Security flow trong Spring Boot
1. Login nhận username/password
2. Service xác thực bằng AuthenticationManager
3. Sinh access token + refresh token
4. Refresh token lưu DB
5. Request sau đó đi qua JwtAuthenticationFilter
6. Parse JWT
7. Load user + permissions
8. Set SecurityContext
9. Controller dùng `@PreAuthorize(...)` hoặc service-level check

Ví dụ:
```java
@PreAuthorize("hasAuthority('customer:view')")
@GetMapping("/{id}")
public ApiResponse<CustomerResponse> getById(@PathVariable Long id) {
    return ApiResponse.success(customerService.getById(id));
}
```

---

# 7.6 File application.yml mẫu
```yaml
server:
  port: 8080

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/crm_retail?useSSL=false&serverTimezone=Asia/Bangkok
    username: root
    password: root
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false
    properties:
      hibernate:
        format_sql: true
  flyway:
    enabled: true
    locations: classpath:db/migration

app:
  security:
    jwt:
      secret: your-very-strong-secret-key
      access-token-expiration-ms: 900000
      refresh-token-expiration-ms: 604800000
```

---

# 7.7 Seed dữ liệu khởi tạo
Nên seed:
- roles: ADMIN, STAFF
- permissions
- role_permissions
- admin account mặc định

---

# 7.8 Gợi ý coding standards backend
- Base package thống nhất
- DTO suffix rõ ràng
- Không để business logic trong controller
- Mọi response format thống nhất
- Dùng enum cho status/type
- Dùng Flyway thay vì ddl-auto update
- Viết unit test cho service quan trọng
- Viết integration test cho auth/order flow

---

# 8. Blueprint Frontend - React + TypeScript + Vite

# 8.1 Tech stack đề xuất
- React 18+
- TypeScript
- Vite
- React Router
- TanStack Query
- Axios
- Zustand hoặc Redux Toolkit
- React Hook Form
- Zod/Yup
- TailwindCSS hoặc Ant Design / MUI
- Recharts cho dashboard
- dayjs

Khuyến nghị:
- Nếu muốn nhanh và chuẩn admin dashboard: Ant Design
- Nếu muốn custom UI nhiều: TailwindCSS + component riêng

---

# 8.2 Cấu trúc thư mục chuyên nghiệp

```text
crm-retail-frontend/
├─ public
├─ src
│  ├─ main.tsx
│  ├─ app
│  │  ├─ router
│  │  │  ├─ index.tsx
│  │  │  ├─ AppRouter.tsx
│  │  │  ├─ ProtectedRoute.tsx
│  │  │  └─ PermissionRoute.tsx
│  │  ├─ providers
│  │  │  ├─ QueryProvider.tsx
│  │  │  └─ AppProvider.tsx
│  │  ├─ store
│  │  │  ├─ auth.store.ts
│  │  │  └─ app.store.ts
│  │  └─ layouts
│  │     ├─ MainLayout.tsx
│  │     ├─ AuthLayout.tsx
│  │     └─ components
│  │        ├─ Sidebar.tsx
│  │        ├─ Header.tsx
│  │        └─ AppBreadcrumb.tsx
│  ├─ common
│  │  ├─ api
│  │  │  ├─ axiosClient.ts
│  │  │  ├─ interceptors.ts
│  │  │  └─ endpoints.ts
│  │  ├─ components
│  │  │  ├─ DataTable
│  │  │  ├─ Form
│  │  │  ├─ Modal
│  │  │  ├─ PageHeader
│  │  │  ├─ SearchFilter
│  │  │  └─ EmptyState
│  │  ├─ constants
│  │  │  ├─ routes.ts
│  │  │  ├─ permissions.ts
│  │  │  └─ enums.ts
│  │  ├─ hooks
│  │  │  ├─ useAuth.ts
│  │  │  ├─ usePermission.ts
│  │  │  └─ useDebounce.ts
│  │  ├─ types
│  │  │  ├─ api.ts
│  │  │  ├─ auth.ts
│  │  │  ├─ customer.ts
│  │  │  ├─ product.ts
│  │  │  ├─ order.ts
│  │  │  └─ promotion.ts
│  │  ├─ utils
│  │  │  ├─ format.ts
│  │  │  ├─ storage.ts
│  │  │  ├─ token.ts
│  │  │  └─ permission.ts
│  │  └─ styles
│  │     └─ global.css
│  ├─ features
│  │  ├─ auth
│  │  │  ├─ api
│  │  │  ├─ components
│  │  │  ├─ hooks
│  │  │  ├─ pages
│  │  │  │  └─ LoginPage.tsx
│  │  │  └─ schemas
│  │  ├─ dashboard
│  │  ├─ customers
│  │  ├─ products
│  │  ├─ promotions
│  │  ├─ orders
│  │  ├─ users
│  │  └─ roles
│  └─ assets
├─ index.html
├─ package.json
├─ tsconfig.json
└─ vite.config.ts
```

---

# 8.3 Tư duy tổ chức frontend
- `app`: những gì thuộc cấu hình app tổng thể
- `common`: thành phần dùng chung
- `features`: chức năng theo domain nghiệp vụ
- Mỗi feature tự chứa:
  - api
  - components
  - pages
  - hooks
  - schemas
  - types

---

# 8.4 Flow auth phía frontend
1. User nhập username/password
2. Gọi API login
3. Nhận access token + refresh token + user info + permissions
4. Lưu auth state
5. Redirect vào dashboard
6. Mỗi request gắn Authorization header
7. Nếu access token hết hạn:
   - interceptor gọi refresh token
   - cập nhật token mới
   - retry request cũ
8. Nếu refresh fail:
   - logout
   - redirect login

---

# 8.5 Protected route
## ProtectedRoute
- Chỉ kiểm tra đã login chưa

## PermissionRoute
- Kiểm tra có permission cần thiết không

Ví dụ:
```tsx
<PermissionRoute permission="customer:view">
  <CustomerListPage />
</PermissionRoute>
```

---

# 8.6 Store auth gợi ý
Lưu:
- accessToken
- refreshToken
- user
- permissions
- isAuthenticated

---

# 8.7 Ví dụ type TypeScript

```ts
export interface AuthUser {
  id: number;
  username: string;
  fullName: string;
  role: string;
  permissions: string[];
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}
```

---

# 8.8 Ví dụ permission helper

```ts
export const hasPermission = (
  permissions: string[],
  required: string
): boolean => permissions.includes(required);
```

---

# 8.9 Ví dụ module customers
```text
features/customers
├─ api
│  └─ customer.api.ts
├─ components
│  ├─ CustomerForm.tsx
│  ├─ CustomerTable.tsx
│  └─ CustomerFilter.tsx
├─ hooks
│  ├─ useCustomers.ts
│  └─ useCustomerDetail.ts
├─ pages
│  ├─ CustomerListPage.tsx
│  ├─ CustomerCreatePage.tsx
│  ├─ CustomerEditPage.tsx
│  └─ CustomerDetailPage.tsx
├─ schemas
│  └─ customer.schema.ts
└─ types
   └─ customer.type.ts
```

---

# 8.10 package.json gợi ý
```json
{
  "name": "crm-retail-frontend",
  "private": true,
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint ."
  }
}
```

---

# 8.11 Cách viết api client
- Tạo axios instance
- Request interceptor gắn token
- Response interceptor xử lý refresh token
- Chuẩn hóa response type

---

# 8.12 UI pages tối thiểu
## Auth
- Login

## Dashboard
- Dashboard overview

## Customers
- Danh sách
- Tạo mới
- Chỉnh sửa
- Chi tiết

## Products
- Danh sách
- Tạo mới
- Chỉnh sửa

## Orders
- Danh sách
- Tạo đơn
- Chi tiết đơn

## Promotions
- Danh sách
- Tạo mới
- Chỉnh sửa

## Users
- Danh sách user
- Tạo user
- Sửa role / status

---

# 9. Quy ước coding chuyên nghiệp

# 9.1 Frontend
- Mỗi feature có type riêng
- Không gọi API trực tiếp trong component lớn nếu có thể tách hook
- Tách component presentational và page-level logic
- Permission check ở route và ở UI action
- Form validate bằng schema
- Tên file rõ ràng, không viết tắt khó hiểu

# 9.2 Backend
- API versioning `/api/v1`
- Không để exception thô tràn ra client
- Validation rõ message
- Dùng transaction ở order create / confirm / cancel
- Không dùng entity làm response
- Viết migration từng bước

---

# 10. Luồng nghiệp vụ mẫu chi tiết

# 10.1 Luồng đăng nhập
1. User nhập username/password
2. Backend xác thực
3. Trả access token + refresh token + profile
4. FE lưu auth state
5. FE vào dashboard

# 10.2 Luồng tạo đơn hàng
1. Staff vào màn tạo order
2. Chọn customer
3. Chọn sản phẩm
4. Nhập số lượng
5. FE gọi BE kiểm tra/tính giá nếu cần
6. Chọn promotion
7. BE validate promotion
8. FE submit order
9. BE tạo order + order_items
10. BE trả detail order
11. FE chuyển sang màn chi tiết đơn

# 10.3 Luồng hủy đơn
1. User nhấn cancel
2. FE hỏi confirm + reason
3. BE kiểm tra quyền
4. BE kiểm tra trạng thái
5. Update status CANCELLED
6. Ghi history
7. Hoàn stock nếu bật quản lý tồn
8. Trả kết quả thành công

---

# 11. Danh sách permission đề xuất đầy đủ hơn

- dashboard:view

- customer:view
- customer:create
- customer:update
- customer:change_status
- customer:delete

- product:view
- product:create
- product:update
- product:change_status
- product:delete

- category:view
- category:create
- category:update

- order:view
- order:create
- order:update
- order:confirm
- order:pay
- order:cancel

- promotion:view
- promotion:create
- promotion:update
- promotion:change_status

- user:view
- user:create
- user:update
- user:change_status

- role:view
- permission:view

---

# 12. Phân quyền mẫu

## ADMIN
Toàn bộ permission

## STAFF
- dashboard:view
- customer:view
- customer:create
- customer:update
- product:view
- order:view
- order:create
- order:confirm
- promotion:view

---

# 13. Validation rules đề xuất

# 13.1 Customer
- fullName: required, max 150
- phone: regex phone
- email: email format
- dateOfBirth: không lớn hơn ngày hiện tại

# 13.2 Product
- sku: required, unique
- name: required
- sellingPrice >= 0
- costPrice >= 0
- stockQuantity >= 0

# 13.3 Order
- customerId: required
- items.length > 0
- quantity > 0
- promotion phải valid theo thời gian và min order

# 13.4 User
- username: required, unique
- password: đủ mạnh
- roleId: required

---

# 14. Non-functional requirements

- API response < 2 giây cho thao tác phổ biến
- Phân trang danh sách lớn
- Có search/filter/sort cơ bản
- Có log lỗi
- Có audit cho các hành động quan trọng
- Có migration DB
- Dễ scale module

---

# 15. Lộ trình triển khai khuyến nghị

# Phase 1
- Init project FE/BE
- Login JWT
- Role + permission
- CRUD customer
- CRUD product

# Phase 2
- Order management
- Order item
- Promotion cơ bản
- Order history

# Phase 3
- Dashboard
- User management
- Tối ưu UI/UX
- Audit log
- Test

---

# 16. Starter tasks thực tế

## Backend
- Tạo project Spring Boot
- Config MySQL + Flyway
- Tạo schema auth
- Login + refresh token
- Seed role / permission / admin
- CRUD customer
- CRUD product
- CRUD promotion
- Create order + confirm + cancel
- Dashboard APIs

## Frontend
- Tạo project Vite React TS
- Config router
- Config axios + interceptor
- Login page
- Auth store
- ProtectedRoute + PermissionRoute
- Customer screens
- Product screens
- Order screens
- Promotion screens
- Dashboard

---
