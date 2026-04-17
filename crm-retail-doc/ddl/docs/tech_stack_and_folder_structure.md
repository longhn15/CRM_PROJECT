# CRM Retail System - Tech Stack & Folder Structure

## 1. Công nghệ sử dụng (Tech Stack)

### Frontend

* React 18+
* TypeScript
* Vite
* React Router
* Axios
* Zustand hoặc Redux Toolkit
* React Hook Form
* Zod (validation)
* TailwindCSS hoặc Ant Design / MUI
* Recharts (dashboard)
* dayjs

---

### Backend

* Java 17 / 21
* Spring Boot 3.x
* Spring Web
* Spring Security
* Spring Data JPA
* Hibernate
* MySQL Driver
* Flyway (database migration)
* Lombok
* MapStruct
* JWT (jjwt hoặc Spring Security JWT)
* OpenAPI / Swagger
* Logback

---

### Database

* MySQL
* Chuẩn hóa dữ liệu phù hợp production
* Sử dụng Flyway để quản lý migration

---

### Authentication & Authorization

* JWT (Access Token + Refresh Token)
* RBAC (Role-Based Access Control)

---

## 2. Cấu trúc thư mục Backend

```text
crm-retail-backend/
├─ src/main/java/com/example/crmretail
│ ├─ CrmRetailApplication.java
│ ├─ config
│ │ ├─ OpenApiConfig.java
│ │ ├─ CorsConfig.java
│ │ ├─ JacksonConfig.java
│ │ └─ JpaConfig.java
│ ├─ security
│ │ ├─ JwtTokenProvider.java
│ │ ├─ JwtAuthenticationFilter.java
│ │ ├─ SecurityConfig.java
│ │ ├─ CustomUserDetailsService.java
│ │ ├─ SecurityUtils.java
│ │ └─ PermissionEvaluatorService.java
│ ├─ common
│ │ ├─ exception
│ │ │ ├─ GlobalExceptionHandler.java
│ │ │ ├─ BusinessException.java
│ │ │ ├─ ResourceNotFoundException.java
│ │ │ └─ UnauthorizedException.java
│ │ ├─ response
│ │ │ ├─ ApiResponse.java
│ │ │ ├─ PageResponse.java
│ │ │ └─ ErrorResponse.java
│ │ ├─ util
│ │ │ ├─ DateTimeUtils.java
│ │ │ ├─ CodeGenerator.java
│ │ │ └─ ValidationUtils.java
│ │ ├─ constant
│ │ │ ├─ SecurityConstants.java
│ │ │ ├─ OrderStatus.java
│ │ │ ├─ UserStatus.java
│ │ │ └─ PromotionType.java
│ │ └─ audit
│ │    └─ AuditService.java
│ ├─ modules
│ │ ├─ auth-module
│ │ ├─ iam-module
│ │ ├─ customer-module
│ │ ├─ catalog-module
│ │ ├─ sales-module
│ │ ├─ promotion-module
│ │ ├─ store-module
│ │ └─ dashboard-module
│ └─ infrastructure
│    ├─ persistence
│    ├─ external
│    └─ cache
├─ src/main/resources
│ ├─ application.yml
│ ├─ application-dev.yml
│ ├─ application-prod.yml
│ └─ db/migration
│    ├─ V1__init_schema.sql
│    ├─ V2__seed_roles_permissions.sql
│    └─ V3__seed_admin_user.sql
└─ pom.xml
```

---

## 3. Cấu trúc module Backend (ví dụ Customer)

```text
modules/customer
├─ controller
├─ dto
│  ├─ request
│  └─ response
├─ entity
├─ repository
├─ service
│  └─ impl
└─ mapper
```

---

## 4. Nguyên tắc tổ chức

### Backend

* Controller: nhận request/response
* Service: xử lý business logic
* Repository: truy vấn DB
* Mapper: chuyển đổi DTO ↔ Entity
* Tách module theo domain

### Frontend

* Feature-based structure
* Tách rõ:

  * logic (hooks)
  * UI (components)
  * page (pages)
* API call không đặt trực tiếp trong component lớn
* Permission check ở cả route và UI

---

## 5. Tổng kết

Hệ thống sử dụng:

* Kiến trúc module-based (backend)
* Kiến trúc feature-based (frontend)
* JWT + RBAC cho bảo mật
* MySQL + Flyway cho quản lý dữ liệu

**=> Mục tiêu:** dễ mở rộng, dễ maintain, gần với production thực tế.
