# Local Dev Runbook

Tài liệu này mô tả cách chạy `crm_be` và `crm_fe` trên môi trường local sạch.

## 1. Yêu Cầu

- JDK 21+.
- Maven 3.9+.
- Node.js 18+.
- npm 9+.
- MySQL 8.0+.
- Redis 7+.

## 2. Dịch Vụ Cần Chạy

### MySQL

Tạo database:

```sql
CREATE DATABASE crm_retail_dev
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Backend mặc định dùng database `crm_retail_dev` ở `localhost:3306`.

### Redis

Redis chạy local tại `localhost:6379`.

## 3. Biến Môi Trường Bắt Buộc

Backend đọc các biến sau từ `crm_be/src/main/resources/application-dev.yml`:

- `MAIL_USERNAME`
- `MAIL_PASSWORD`
- `JWT_SECRET`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Frontend dùng:

- `VITE_API_URL=http://localhost:8080`

## 4. Chạy Backend

```bash
cd crm_be
mvn clean test
mvn spring-boot:run
```

Backend sẽ chạy tại `http://localhost:8080`.

## 5. Chạy Frontend

```bash
cd crm_fe
npm install
npm run dev
```

Frontend chạy tại `http://localhost:3000`.

## 6. Seed Account Và Role

Sau khi backend khởi động và Flyway chạy xong, hệ thống có sẵn:

- `admin / 123456` với role `SYSTEM_ADMIN`.
- `hoangngoclong / 123456` với role `SALES_MANAGER`.

Role seed hiện có:

- `SYSTEM_ADMIN`: toàn quyền.
- `SALES_MANAGER`: quản lý customer, order, dashboard và một phần IAM.

## 7. Lưu Ý Khi Dev

- Không sửa DDL trực tiếp; dùng Flyway migration.
- Nếu thay đổi config backend, hãy kiểm tra lại `mvn test`.
- Nếu thay đổi frontend shared component hoặc route, chạy lại `npm run lint` và `npm run build`.
