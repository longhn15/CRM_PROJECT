# BACKEND_RULES.md — Spring Boot Conventions

> Đọc file này khi làm task liên quan đến backend (controller, service, repository, entity).

---

## Naming conventions

| Thành phần   | Convention               | Ví dụ                            |
|--------------|--------------------------|----------------------------------|
| Package      | lowercase, dot-separated | `com.company.project.user`       |
| Class        | PascalCase               | `UserService`, `OrderController` |
| Method       | camelCase                | `findUserById`, `createOrder`    |
| Variable     | camelCase                | `userId`, `orderList`            |
| Constant     | UPPER_SNAKE_CASE         | `MAX_RETRY_COUNT`                |
| Table/Entity | PascalCase (class), snake_case (DB) | `UserProfile` → `user_profile` |

---

## Cấu trúc thư mục — Domain + Layer (BẮT BUỘC)

Tổ chức theo **domain ở cấp ngoài**, bên trong mỗi domain chia **sub-package theo layer**.

```
backend/
├── pom.xml
└── src/
    ├── main/
    │   ├── java/com/{company}/{project}/
    │   │
    │   ├── common/
    │   │   ├── response/
    │   │   │   ├── ApiSuccessResponse.java
    │   │   │   └── ApiErrorResponse.java
    │   │   │
    │   │   ├── exception/
    │   │   │   ├── AppException.java
    │   │   │   ├── ErrorCode.java
    │   │   │   └── GlobalExceptionHandler.java
    │   │   │
    │   │   ├── security/
    │   │   │   ├── JwtProvider.java
    │   │   │   ├── JwtProperties.java
    │   │   │   ├── JwtAuthenticationFilter.java
    │   │   │   └── SecurityConstants.java
    │   │   │
    │   │   └── config/
    │   │       ├── SecurityConfig.java
    │   │       ├── OpenApiConfig.java
    │   │       └── JacksonConfig.java
    │   │
    │   ├── module/
    │   │   │
    │   │   ├── auth/
    │   │   │   ├── controller/
    │   │   │   │   └── AuthController.java
    │   │   │   ├── service/
    │   │   │   │   ├── AuthService.java
    │   │   │   │   └── impl/
    │   │   │   │       └── AuthServiceImpl.java
    │   │   │   ├── repository/
    │   │   │   │   └── TokenRepository.java
    │   │   │   ├── entity/
    │   │   │   │   └── RevokedToken.java
    │   │   │   ├── dto/
    │   │   │   │   ├── request/
    │   │   │   │   │   ├── LoginRequest.java
    │   │   │   │   │   └── RefreshTokenRequest.java
    │   │   │   │   └── response/
    │   │   │   │       ├── AuthResponse.java
    │   │   │   │       └── TokenResponse.java
    │   │   │   └── mapper/
    │   │   │       └── AuthMapper.java
    │   │   │
    │   │   ├── iam/
    │   │   │   ├── controller/
    │   │   │   │   └── RoleController.java
    │   │   │   ├── service/
    │   │   │   │   ├── RoleService.java
    │   │   │   │   └── impl/
    │   │   │   │       └── RoleServiceImpl.java
    │   │   │   ├── repository/
    │   │   │   │   └── RoleRepository.java
    │   │   │   ├── entity/
    │   │   │   │   ├── Role.java
    │   │   │   │   └── Permission.java
    │   │   │   ├── dto/
    │   │   │   │   ├── request/
    │   │   │   │   │   ├── CreateRoleRequest.java
    │   │   │   │   │   └── AssignPermissionRequest.java
    │   │   │   │   └── response/
    │   │   │   │       └── RoleResponse.java
    │   │   │   └── mapper/
    │   │   │       └── RoleMapper.java
    │   │   │
    │   │   ├── user/
    │   │   │   ├── controller/
    │   │   │   │   └── UserController.java
    │   │   │   ├── service/
    │   │   │   │   ├── UserService.java
    │   │   │   │   ├── CustomUserDetailsService.java
    │   │   │   │   └── impl/
    │   │   │   │       ├── UserServiceImpl.java
    │   │   │   │       └── CustomUserDetailsServiceImpl.java
    │   │   │   ├── repository/
    │   │   │   │   └── UserRepository.java
    │   │   │   ├── entity/
    │   │   │   │   └── User.java
    │   │   │   ├── dto/
    │   │   │   │   ├── request/
    │   │   │   │   │   ├── CreateUserRequest.java
    │   │   │   │   │   └── UpdateUserRequest.java
    │   │   │   │   └── response/
    │   │   │   │       └── UserResponse.java
    │   │   │   └── mapper/
    │   │   │       └── UserMapper.java
    │   │   │
    │   │   ├── customer/
    │   │   │   ├── controller/
    │   │   │   │   └── CustomerController.java
    │   │   │   ├── service/
    │   │   │   │   ├── CustomerService.java
    │   │   │   │   └── impl/
    │   │   │   │       └── CustomerServiceImpl.java
    │   │   │   ├── repository/
    │   │   │   │   └── CustomerRepository.java
    │   │   │   ├── entity/
    │   │   │   │   └── Customer.java
    │   │   │   ├── dto/
    │   │   │   │   ├── request/
    │   │   │   │   │   ├── CreateCustomerRequest.java
    │   │   │   │   │   └── UpdateCustomerRequest.java
    │   │   │   │   └── response/
    │   │   │   │       └── CustomerResponse.java
    │   │   │   └── mapper/
    │   │   │       └── CustomerMapper.java
    │   │   │
    │   │   ├── catalog/
    │   │   │   ├── controller/
    │   │   │   │   ├── ProductController.java
    │   │   │   │   └── CategoryController.java
    │   │   │   ├── service/
    │   │   │   │   ├── ProductService.java
    │   │   │   │   ├── CategoryService.java
    │   │   │   │   └── impl/
    │   │   │   │       ├── ProductServiceImpl.java
    │   │   │   │       └── CategoryServiceImpl.java
    │   │   │   ├── repository/
    │   │   │   │   ├── ProductRepository.java
    │   │   │   │   └── CategoryRepository.java
    │   │   │   ├── entity/
    │   │   │   │   ├── Product.java
    │   │   │   │   └── Category.java
    │   │   │   ├── dto/
    │   │   │   │   ├── request/
    │   │   │   │   │   ├── CreateProductRequest.java
    │   │   │   │   │   ├── UpdateProductRequest.java
    │   │   │   │   │   ├── CreateCategoryRequest.java
    │   │   │   │   │   └── UpdateCategoryRequest.java
    │   │   │   │   └── response/
    │   │   │   │       ├── ProductResponse.java
    │   │   │   │       └── CategoryResponse.java
    │   │   │   └── mapper/
    │   │   │       ├── ProductMapper.java
    │   │   │       └── CategoryMapper.java
    │   │   │
    │   │   ├── sales/
    │   │   │   ├── controller/
    │   │   │   │   ├── OrderController.java
    │   │   │   │   └── InvoiceController.java
    │   │   │   ├── service/
    │   │   │   │   ├── OrderService.java
    │   │   │   │   ├── InvoiceService.java
    │   │   │   │   └── impl/
    │   │   │   │       ├── OrderServiceImpl.java
    │   │   │   │       └── InvoiceServiceImpl.java
    │   │   │   ├── repository/
    │   │   │   │   ├── OrderRepository.java
    │   │   │   │   ├── OrderItemRepository.java
    │   │   │   │   └── InvoiceRepository.java
    │   │   │   ├── entity/
    │   │   │   │   ├── Order.java
    │   │   │   │   ├── OrderItem.java
    │   │   │   │   └── Invoice.java
    │   │   │   ├── dto/
    │   │   │   │   ├── request/
    │   │   │   │   │   ├── CreateOrderRequest.java
    │   │   │   │   │   ├── UpdateOrderStatusRequest.java
    │   │   │   │   │   └── CreateInvoiceRequest.java
    │   │   │   │   └── response/
    │   │   │   │       ├── OrderResponse.java
    │   │   │   │       ├── OrderDetailResponse.java
    │   │   │   │       └── InvoiceResponse.java
    │   │   │   └── mapper/
    │   │   │       ├── OrderMapper.java
    │   │   │       └── InvoiceMapper.java
    │   │   │
    │   │   ├── promotion/
    │   │   │   ├── controller/
    │   │   │   │   └── PromotionController.java
    │   │   │   ├── service/
    │   │   │   │   ├── PromotionService.java
    │   │   │   │   └── impl/
    │   │   │   │       └── PromotionServiceImpl.java
    │   │   │   ├── repository/
    │   │   │   │   └── PromotionRepository.java
    │   │   │   ├── entity/
    │   │   │   │   └── Promotion.java
    │   │   │   ├── dto/
    │   │   │   │   ├── request/
    │   │   │   │   │   ├── CreatePromotionRequest.java
    │   │   │   │   │   └── UpdatePromotionRequest.java
    │   │   │   │   └── response/
    │   │   │   │       └── PromotionResponse.java
    │   │   │   └── mapper/
    │   │   │       └── PromotionMapper.java
    │   │   │
    │   │   └── store/
    │   │       ├── controller/
    │   │       │   └── StoreController.java
    │   │       ├── service/
    │   │       │   ├── StoreService.java
    │   │       │   └── impl/
    │   │       │       └── StoreServiceImpl.java
    │   │       ├── repository/
    │   │       │   └── StoreRepository.java
    │   │       ├── entity/
    │   │       │   └── Store.java
    │   │       ├── dto/
    │   │       │   ├── request/
    │   │       │   │   ├── CreateStoreRequest.java
    │   │       │   │   └── UpdateStoreRequest.java
    │   │       │   └── response/
    │   │       │       └── StoreResponse.java
    │   │       └── mapper/
    │   │           └── StoreMapper.java
    │   │
    │   └── RetailApplication.java
    │
    └── resources/
        ├── application.yml
        ├── application-dev.yml
        ├── application-test.yml
        ├── application-prod.yml
        └── db/
            └── migration/
                ├── V1__create_auth_tables.sql
                ├── V2__create_iam_tables.sql
                ├── V3__create_user_tables.sql
                ├── V4__create_customer_tables.sql
                ├── V5__create_catalog_tables.sql
                ├── V6__create_store_tables.sql
                ├── V7__create_sales_tables.sql
                └── V8__create_promotion_tables.sql

    └── test/
        ├── java/com/{company}/{project}/
        │   │
        │   ├── auth/
        │   │   ├── AuthControllerTest.java
        │   │   └── AuthServiceTest.java
        │   │
        │   ├── iam/
        │   │   ├── RoleControllerTest.java
        │   │   └── RoleServiceTest.java
        │   │
        │   ├── user/
        │   │   └── UserServiceTest.java
        │   │
        │   ├── customer/
        │   │   └── CustomerServiceTest.java
        │   │
        │   ├── catalog/
        │   │   ├── ProductServiceTest.java
        │   │   └── CategoryServiceTest.java
        │   │
        │   ├── sales/
        │   │   ├── OrderServiceTest.java
        │   │   └── InvoiceServiceTest.java
        │   │
        │   ├── promotion/
        │   │   └── PromotionServiceTest.java
        │   │
        │   ├── store/
        │   │   └── StoreServiceTest.java
        │   │
        │   └── common/
        │       └── TestConfig.java
        │
        └── resources/
            ├── application-test.yml
            └── data.sql
            
**Quy tắc module:**
- `module/` là package cha chứa toàn bộ module nghiệp vụ — mỗi module là một sub-package bên trong.
- Bên trong mỗi module, **bắt buộc chia sub-package theo layer**: `controller`, `service`, `repository`, `entity`, `dto`, `mapper`.
- `dto/` luôn tách thành `dto/request/` (nhận từ client) và `dto/response/` (trả về client).
- Chỉ những class thực sự dùng chung (response wrapper, exception, config) mới đặt vào `common/`.
- Enum, constant, validator riêng của module → đặt trong `entity/` của module đó, không đưa vào `common/`.
- Khi module A cần gọi module B → inject **interface Service** của B, không inject Repository chéo module.
- Một module mới = tạo một package mới trong `module/` với đầy đủ sub-package, không nhét vào module đã có.

---

## Cấu hình Resources

### application.yml — chỉ khai báo active profile

```yaml
spring:
  profiles:
    active: dev
```

### application-dev.yml

```yaml
server:
  port: 8080

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/{db_name}?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
    username: root
    password: secret
    driver-class-name: com.mysql.cj.jdbc.Driver

  jpa:
    hibernate:
      ddl-auto: validate       # Flyway quản lý schema — Hibernate chỉ validate
    show-sql: true
    properties:
      hibernate:
        format_sql: true
        dialect: org.hibernate.dialect.MySQL8Dialect

  flyway:
    enabled: true
    locations: classpath:db/migration
    baseline-on-migrate: true

app:
  jwt:
    secret: dev-secret-key-change-in-prod
    expiration-ms: 86400000
```

### application-prod.yml

```yaml
server:
  port: 8080

spring:
  datasource:
    url: ${DB_URL}
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
    driver-class-name: com.mysql.cj.jdbc.Driver

  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQL8Dialect

  flyway:
    enabled: true
    locations: classpath:db/migration

app:
  jwt:
    secret: ${JWT_SECRET}
    expiration-ms: ${JWT_EXPIRATION_MS}
```

### application-test.yml

```yaml
spring:
  datasource:
    url: jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1
    driver-class-name: org.h2.Driver
    username: sa
    password:

  jpa:
    hibernate:
      ddl-auto: create-drop
    show-sql: true

  flyway:
    enabled: false
```

**Quy tắc config:**
- `application.yml` chỉ chứa `spring.profiles.active` — không hardcode bất kỳ giá trị nào khác.
- Prod **bắt buộc** dùng biến môi trường `${VAR}` cho mọi thông tin nhạy cảm (DB, JWT secret).
- `ddl-auto: validate` ở dev và prod — **không dùng** `update` hay `create-drop` khi đã có Flyway.
- Test dùng H2 in-memory + tắt Flyway để chạy nhanh, độc lập với DB thật.

---

## Cấu trúc layer bắt buộc (trong mỗi module)

```
Controller → Service (interface) → ServiceImpl → Repository → Entity
```

- **Controller**: chỉ nhận request, gọi service, trả response. Không chứa business logic.
- **Service**: interface khai báo method.
- **ServiceImpl**: implement business logic.
- **Repository**: extend `JpaRepository`, chỉ chứa query.
- **Entity**: mapping với DB table, có annotation đầy đủ.
- **DTO**: object truyền giữa controller ↔ service. Không expose Entity trực tiếp ra ngoài.
- **Mapper**: convert Entity ↔ DTO (dùng MapStruct hoặc viết manual).

---

## Controller

```java
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/{id}")
    public ResponseEntity<ApiSuccessResponse<UserResponse>> getUserById(@PathVariable String id) {
        UserResponse user = userService.findById(id);
        return ResponseEntity.ok(ApiSuccessResponse.of(user));
    }

    @PostMapping
    public ResponseEntity<ApiSuccessResponse<UserResponse>> createUser(
            @RequestBody @Valid CreateUserRequest request) {
        UserResponse created = userService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiSuccessResponse.of(created));
    }
}
```

**Quy tắc controller:**
- Luôn dùng `ResponseEntity<ApiSuccessResponse<T>>` — xem `API_PATTERNS.md`.
- Annotate `@Valid` cho mọi request body.
- Không xử lý exception ở đây — để `GlobalExceptionHandler` trong `common/exception` xử lý.
- Base path: `/api/v1/{resource}` (số nhiều, lowercase).

---

## Service

```java
// module/user/service/UserService.java
public interface UserService {
    UserResponse findById(String id);
    UserResponse create(CreateUserRequest request);
    UserResponse update(String id, UpdateUserRequest request);
    void delete(String id);
    Page<UserResponse> findAll(Pageable pageable);
}
```

```java
// module/user/service/impl/UserServiceImpl.java
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper     userMapper;

    @Override
    public UserResponse findById(String id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        return userMapper.toResponse(user);
    }

    @Override
    @Transactional
    public UserResponse create(CreateUserRequest request) {
        User user = userMapper.toEntity(request);
        user = userRepository.save(user);
        return userMapper.toResponse(user);
    }
}
```

**Quy tắc service:**
- Class-level `@Transactional(readOnly = true)`, override bằng `@Transactional` cho write operations.
- Throw `AppException` với `ErrorCode` tương ứng — không throw `RuntimeException` trực tiếp.
- Nhận DTO/Request object, trả về DTO — không nhận/trả Entity.

---

## Entity

```java
// module/user/entity/User.java
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @UuidGenerator                           // Hibernate 6 — tự generate UUID khi persist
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

**Quy tắc entity:**
- **ID dùng UUID** — `@UuidGenerator` + `private String id`, không dùng `Long` + `AUTO_INCREMENT`.
- Luôn có `createdAt` và `updatedAt` (dùng `@CreationTimestamp` / `@UpdateTimestamp`).
- Khai báo `length` cho `@Column` kiểu String.
- Dùng Lombok: `@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor`.
- Không dùng `@Data` vì gây vấn đề với `equals/hashCode` khi có relationship.

---

## DTO & Validation

```java
// module/user/dto/request/CreateUserRequest.java
public record CreateUserRequest(
    @NotBlank(message = "Full name is required")
    @Size(max = 100)
    String fullName,

    @NotBlank
    @Email(message = "Invalid email format")
    String email,

    @NotBlank
    @Size(min = 8, message = "Password must be at least 8 characters")
    String password
) {}

```java
// module/user/dto/response/UserResponse.java
public record UserResponse(
    String id,
    String fullName,
    String email,
    LocalDateTime createdAt
) {}
```
```

- `dto/request/` chứa các class nhận từ client (`CreateXxxRequest`, `UpdateXxxRequest`).
- `dto/response/` chứa các class trả về client (`XxxResponse`, `XxxDetailResponse`).
- Dùng Java Record cho cả request lẫn response — bất biến, gọn.
- Luôn có validation annotation với message rõ ràng trên request.
- Không expose field nhạy cảm (password, token) trong response.

---

## Repository

```java
// module/user/repository/UserRepository.java
public interface UserRepository extends JpaRepository<User, String> {

    Optional<User> findByEmail(String email);

    @Query("SELECT u FROM User u WHERE u.fullName LIKE %:name%")
    Page<User> searchByName(@Param("name") String name, Pageable pageable);

    boolean existsByEmail(String email);
}
```

---

## Pagination

Luôn dùng `Pageable` cho danh sách, không bao giờ lấy `findAll()` không phân trang.

```java
// Controller
@GetMapping
public ResponseEntity<ApiSuccessResponse<Page<UserResponse>>> getAll(
        @RequestParam(defaultValue = "0")         int page,
        @RequestParam(defaultValue = "20")        int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "DESC")      String direction) {

    Pageable pageable = PageRequest.of(page, size,
            Sort.by(Sort.Direction.fromString(direction), sortBy));

    return ResponseEntity.ok(ApiSuccessResponse.of(userService.findAll(pageable)));
}
```
