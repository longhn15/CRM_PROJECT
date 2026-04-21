# AI_CONTEXT.md — Project Context Master File

> **Bắt buộc đọc file này TRƯỚC KHI làm bất kỳ task nào.**
> Sau đó đọc thêm file rule liên quan tương ứng với task.

---

## Stack

| Layer     | Technology              | Version |
|-----------|-------------------------|---------|
| Backend   | Spring Boot             | 3.x     |
| Frontend  | ReactJS + TypeScript    | 18.x    |
| Database  | MySQL                   | 8.x     |
| ORM       | Spring Data JPA / Hibernate |     |
| Migration | Flyway                  |         |
| Auth      | Spring Security + JWT   |         |
| Build     | Maven                   |         |

---

## Cấu trúc thư mục tổng quan

```
project-root/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/{company}/{project}/
│   │   │   │   ├── module/               ← Chia theo module nghiệp vụ (xem bên dưới)
│   │   │   │   ├── common/               ← Dùng chung toàn project
│   │   │   │   │   ├── response/
│   │   │   │   │   │   ├── ApiSuccessResponse.java   ← trả về khi thành công
│   │   │   │   │   │   └── ApiErrorResponse.java     ← trả về khi có lỗi
│   │   │   │   │   └── exception/        ← ErrorCode, AppException, GlobalExceptionHandler
│   │   │   │   └── config/               ← SecurityConfig, JwtConfig, ...
│   │   │   └── resources/
│   │   │       ├── application.yml                    ← Chỉ khai báo active profile
│   │   │       ├── application-dev.yml                ← Config môi trường dev
│   │   │       ├── application-prod.yml               ← Config môi trường prod
│   │   │       └── db/
│   │   │           └── migration/                     ← Flyway migration scripts
│   │   │               ├── V1__create_users_table.sql
│   │   │               ├── V2__create_orders_table.sql
│   │   │               └── V3__create_products_table.sql
│   │   └── test/
│   │       ├── java/com/{company}/{project}/           ← Unit / Integration tests
│   │       └── resources/
│   │           └── application-test.yml               ← H2 in-memory, Flyway disabled
│   └── pom.xml
│
├── frontend/
│   └── src/
│       ├── modules/              ← Chia theo module, mirror với backend
│       ├── components/           ← UI components dùng chung
│       ├── hooks/                ← Custom hooks dùng chung
│       ├── services/             ← axiosInstance, base service
│       ├── types/                ← TypeScript types dùng chung
│       └── utils/
│
└── .ai-context/
    ├── AI_CONTEXT.md             ← (file này)
    ├── BACKEND_RULES.md
    ├── FRONTEND_RULES.md
    ├── DATABASE_RULES.md
    ├── API_PATTERNS.md
    ├── COMPONENT_PATTERNS.md
    ├── ERROR_HANDLING.md
    └── MIGRATION_RULES.md
```

---

## Danh sách module

> Mỗi module là một nghiệp vụ độc lập. Thêm module mới thì khai báo vào đây.

| Module              | Mô tả                                                                 |
|---------------------|----------------------------------------------------------------------|
| `auth-module`       | Quản lý xác thực, JWT token, refresh token và thu hồi token          |
| `iam-module`        | Quản lý phân quyền (role, permission) và audit log                   |
| `user-module`       | Quản lý người dùng, nhân viên, hồ sơ và trạng thái tài khoản         |
| `customer-module`   | Quản lý khách hàng, phân khúc và lịch sử mua sắm                     |
| `catalog-module`    | Quản lý sản phẩm, danh mục, giá bán, media và cấu hình theo cửa hàng |
| `sales-module`      | Xử lý đơn hàng, state machine, checkout và tính toán giá             |
| `promotion-module`  | Áp dụng khuyến mãi, kiểm tra điều kiện và quản lý ngân sách          |
| `store-module`      | Quản lý cửa hàng, giờ hoạt động và phân công nhân sự                 |

---

## Cấu trúc layer chuẩn trong mỗi module (Backend)

Mọi module đều phải tuân thủ đúng cấu trúc sau — không thêm, không bỏ layer:

```
module/
└── {module_name}/                      ví dụ: user/
    ├── controller/
    │   └── UserController.java         ← nhận request, gọi service, trả response
    ├── service/
    │   ├── UserService.java            ← interface khai báo method
    │   └── impl/
    │       └── UserServiceImpl.java    ← implement business logic
    ├── repository/
    │   └── UserRepository.java         ← extends JpaRepository, chứa query
    ├── entity/
    │   └── User.java                   ← mapping DB table
    ├── dto/
    │   ├── request/
    │   │   ├── CreateUserRequest.java
    │   │   └── UpdateUserRequest.java
    │   └── response/
    │       └── UserResponse.java
    └── mapper/
        └── UserMapper.java             ← convert Entity ↔ DTO
```

### Ví dụ thực tế — module `user`

```
module/user/
├── controller/   UserController.java
├── service/      UserService.java
│   └── impl/     UserServiceImpl.java
├── repository/   UserRepository.java
├── entity/       User.java
├── dto/
│   ├── request/  CreateUserRequest.java  |  UpdateUserRequest.java
│   └── response/ UserResponse.java
└── mapper/       UserMapper.java
```

```
module/order/
├── controller/   OrderController.java
├── service/      OrderService.java
│   └── impl/     OrderServiceImpl.java
├── repository/   OrderRepository.java  |  OrderItemRepository.java
├── entity/       Order.java  |  OrderItem.java
├── dto/
│   ├── request/  CreateOrderRequest.java
│   └── response/ OrderResponse.java  |  OrderDetailResponse.java
└── mapper/       OrderMapper.java
```

---

## Luồng dữ liệu qua các layer

```
HTTP Request
    │
    ▼
Controller          — @RestController, @RequestMapping
    │  nhận DTO request, gọi service
    ▼
Service (interface) — @Service, @Transactional
    │  business logic, validate, throw AppException nếu sai
    ▼
Repository          — extends JpaRepository
    │  truy vấn DB, trả Entity
    ▼
Entity              — @Entity, mapping table
    │
    ▼  (Mapper convert Entity → DTO response)
    ▼
Controller          — trả ApiSuccessResponse<DTO>
    │
    ▼
HTTP Response
```

**Quy tắc luồng dữ liệu:**
- Controller **không** chứa business logic — chỉ delegate sang service.
- Service **không** trả Entity ra ngoài — luôn convert sang DTO qua Mapper.
- Repository **không** chứa business logic — chỉ chứa query.
- Entity **không** được expose trực tiếp ra response.
- Exception chỉ throw từ **Service** trở xuống, **không throw trong Controller**.

---

## Cấu trúc module Frontend (mirror với backend)

```
modules/
└── user/
    ├── components/     UserCard.tsx  |  UserForm.tsx  |  UserTable.tsx
    ├── hooks/          useUsers.ts   |  useUserDetail.ts
    ├── services/       userService.ts
    ├── types/          user.types.ts
    └── pages/          UsersPage.tsx |  UserDetailPage.tsx
```

---

## Nguyên tắc chung

1. **Không duplicate logic** — business logic chỉ tồn tại duy nhất ở `ServiceImpl`.
2. **Không cross-module trực tiếp** — nếu module A cần dùng data của module B, gọi qua `Service` của B, không inject `Repository` của B.
3. **Không hardcode** — config, URL, secret key đặt trong `application-{profile}.yml` hoặc biến môi trường.
4. **Luôn validate** — `@Valid` ở controller (backend) và validation schema ở form (frontend).
5. **Response format thống nhất** — xem `API_PATTERNS.md` và `ERROR_HANDLING.md`.
6. **Không để lộ stack trace** — mọi exception đều qua `GlobalExceptionHandler`.

---

## Hướng dẫn đọc file context theo task

| Task                                | Đọc thêm file nào                             |
|-------------------------------------|-----------------------------------------------|
| Tạo module mới (backend)            | `BACKEND_RULES.md` + `API_PATTERNS.md`        |
| Tạo component / page (frontend)     | `FRONTEND_RULES.md` + `COMPONENT_PATTERNS.md` |
| Thiết kế bảng / viết query          | `DATABASE_RULES.md`                           |
| Thêm migration                      | `DATABASE_RULES.md` + `MIGRATION_RULES.md`    |
| Xử lý lỗi / exception               | `ERROR_HANDLING.md`                           |
| Tích hợp API từ frontend            | `API_PATTERNS.md` + `FRONTEND_RULES.md`       |
| Làm toàn bộ 1 feature (full-stack)  | Đọc tất cả các file                           |

---

## Thứ tự thực hiện một feature mới (full-stack)

```
1. Thiết kế DB schema
   └── Tạo migration file  →  DATABASE_RULES.md + MIGRATION_RULES.md

2. Backend — trong module tương ứng
   └── Entity → Repository → Service interface → ServiceImpl → Controller
   └── Xem chuẩn code:  BACKEND_RULES.md

3. Kiểm tra API response format
   └── API_PATTERNS.md + ERROR_HANDLING.md

4. Frontend — trong module tương ứng
   └── types → service → hook → component → page
   └── Xem chuẩn code:  FRONTEND_RULES.md + COMPONENT_PATTERNS.md
```
