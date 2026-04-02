# CRM Retail System

Hệ thống quản lý quan hệ khách hàng bán lẻ, xây dựng trên nền tảng **Spring Boot 3** (backend) và **React 18 + TypeScript** (frontend).

---

## Mục lục

- [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Cài đặt Database](#cài-đặt-database)
- [Chạy Backend](#chạy-backend)
- [Chạy Frontend](#chạy-frontend)
- [Biến môi trường](#biến-môi-trường)
- [Tài khoản mặc định](#tài-khoản-mặc-định)
- [API Documentation](#api-documentation)

---

## Yêu cầu hệ thống

| Công cụ | Phiên bản tối thiểu |
|---------|---------------------|
| Java JDK | 17+ |
| Apache Maven | 3.9+ |
| Node.js | 18+ |
| npm | 9+ |
| MySQL | 8.0+ |

---

## Cấu trúc dự án

```
crm_project/
├── crm-retail-backend/     # Spring Boot 3 API
└── crm-retail-frontend/    # React 18 + Vite
```

---

## Cài đặt Database

### 1. Tạo database MySQL

```sql
CREATE DATABASE crm_retail
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

> Flyway sẽ tự động tạo toàn bộ schema và seed dữ liệu khi backend khởi động lần đầu.  
> **Không** cần chạy script SQL thủ công.

---

## Chạy Backend

### 1. Di chuyển vào thư mục backend

```bash
cd crm-retail-backend
```

### 2. Cấu hình kết nối (tuỳ chọn)

Mặc định backend kết nối với:
- Host: `localhost:3306`
- Database: `crm_retail`
- Username: `root`
- Password: `root`

Để thay đổi, tạo file `src/main/resources/application-local.yml` hoặc truyền biến môi trường:

```bash
export DB_URL=jdbc:mysql://localhost:3306/crm_retail?useSSL=false&serverTimezone=Asia/Ho_Chi_Minh&allowPublicKeyRetrieval=true
export DB_USERNAME=your_username
export DB_PASSWORD=your_password
```

### 3. Build và chạy

```bash
# Chạy trực tiếp (development)
mvn spring-boot:run

# Hoặc build JAR rồi chạy
mvn clean package -DskipTests
java -jar target/crm-retail-*.jar
```

### 4. Kiểm tra

Backend khởi động thành công tại: **http://localhost:8080**

```bash
curl http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@123"}'
```

---

## Chạy Frontend

### 1. Di chuyển vào thư mục frontend

```bash
cd crm-retail-frontend
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Chạy development server

```bash
npm run dev
```

Frontend chạy tại: **http://localhost:5173**

> Vite proxy tự động chuyển tiếp mọi request `/api/*` sang `http://localhost:8080`.  
> **Yêu cầu backend phải đang chạy** trước khi dùng frontend.

### 4. Build production

```bash
npm run build
```

Output tĩnh sẽ nằm trong thư mục `dist/`. Dùng lệnh sau để preview bản build:

```bash
npm run preview
```

---

## Biến môi trường

### Backend

| Biến | Mặc định | Mô tả |
|------|----------|-------|
| `DB_URL` | `jdbc:mysql://localhost:3306/crm_retail?...` | JDBC connection URL |
| `DB_USERNAME` | `root` | Tên đăng nhập MySQL |
| `DB_PASSWORD` | `root` | Mật khẩu MySQL |
| `JWT_SECRET` | *(base64 key mặc định)* | Secret key ký JWT — **bắt buộc thay đổi trên production** |
| `JWT_ACCESS_EXPIRATION` | `900000` (15 phút) | Thời hạn access token (ms) |
| `JWT_REFRESH_EXPIRATION` | `604800000` (7 ngày) | Thời hạn refresh token (ms) |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://localhost:3000` | Danh sách origin được phép CORS |

### Frontend

Tạo file `.env.local` trong `crm-retail-frontend/` nếu cần override:

```env
VITE_API_BASE_URL=http://localhost:8080
```

---

## Tài khoản mặc định

Sau khi Flyway chạy migration, hệ thống có sẵn tài khoản quản trị:

| Trường | Giá trị |
|--------|---------|
| Username | `admin` |
| Password | `Admin@123` |
| Role | `ADMIN` (toàn quyền) |

> **Khuyến nghị:** Đổi mật khẩu ngay sau lần đăng nhập đầu tiên trên môi trường production.

---

## API Documentation

Swagger UI có sẵn sau khi backend khởi động:

- **Swagger UI:** http://localhost:8080/swagger-ui.html
- **OpenAPI JSON:** http://localhost:8080/api-docs

Tất cả API (trừ `/api/v1/auth/login` và `/api/v1/auth/refresh`) yêu cầu header:

```
Authorization: Bearer <access_token>
```

### Các nhóm API chính

| Nhóm | Base path | Mô tả |
|------|-----------|-------|
| Auth | `/api/v1/auth` | Đăng nhập, refresh token, đăng xuất |
| Users | `/api/v1/users` | Quản lý người dùng |
| Roles | `/api/v1/roles` | Danh sách vai trò & quyền |
| Customers | `/api/v1/customers` | Quản lý khách hàng |
| Categories | `/api/v1/categories` | Danh mục sản phẩm |
| Products | `/api/v1/products` | Quản lý sản phẩm |
| Promotions | `/api/v1/promotions` | Chương trình khuyến mãi |
| Orders | `/api/v1/orders` | Quản lý đơn hàng |
| Dashboard | `/api/v1/dashboard` | Thống kê & báo cáo |

---

## Ghi chú phát triển

- Schema database được quản lý hoàn toàn bởi **Flyway** — không sửa trực tiếp DDL.
- `spring.jpa.hibernate.ddl-auto` luôn là `validate` — Flyway chịu trách nhiệm tạo/cập nhật bảng.
- Access token hết hạn sau 15 phút; frontend tự động gọi `/auth/refresh` và retry request.
- Profile `dev` bật `show-sql: true` và log DEBUG để hỗ trợ phát triển.
