# ERROR_HANDLING.md — Error Handling Standards

> Đọc file này khi cần xử lý exception, viết validation, hoặc hiển thị lỗi ở UI.

---

## 1. ErrorCode Enum

Mọi lỗi trong hệ thống **bắt buộc** phải có ErrorCode tương ứng. Không throw exception với message string tùy ý.

```java
// common/exception/ErrorCode.java
@Getter
@RequiredArgsConstructor
public enum ErrorCode {

    // ── Common ──────────────────────────────────────────────────────
    INTERNAL_SERVER_ERROR  (HttpStatus.INTERNAL_SERVER_ERROR, "COMMON_500", "Internal server error"),
    VALIDATION_FAILED      (HttpStatus.BAD_REQUEST,           "COMMON_400", "Validation failed"),
    RESOURCE_NOT_FOUND     (HttpStatus.NOT_FOUND,             "COMMON_404", "Resource not found"),

    // ── Auth ────────────────────────────────────────────────────────
    UNAUTHORIZED           (HttpStatus.UNAUTHORIZED,          "AUTH_001",   "Authentication required"),
    FORBIDDEN              (HttpStatus.FORBIDDEN,             "AUTH_002",   "Access denied"),
    TOKEN_EXPIRED          (HttpStatus.UNAUTHORIZED,          "AUTH_003",   "Token has expired"),
    TOKEN_INVALID          (HttpStatus.UNAUTHORIZED,          "AUTH_004",   "Token is invalid"),

    // ── User ────────────────────────────────────────────────────────
    USER_NOT_FOUND         (HttpStatus.NOT_FOUND,             "USER_001",   "User not found"),
    USER_EMAIL_DUPLICATED  (HttpStatus.CONFLICT,              "USER_002",   "Email already exists"),
    USER_PHONE_DUPLICATED  (HttpStatus.CONFLICT,              "USER_003",   "Phone number already exists"),
    USER_INACTIVE          (HttpStatus.FORBIDDEN,             "USER_004",   "User account is inactive"),

    // ── Order ───────────────────────────────────────────────────────
    ORDER_NOT_FOUND        (HttpStatus.NOT_FOUND,             "ORDER_001",  "Order not found"),
    ORDER_ALREADY_CANCELLED(HttpStatus.CONFLICT,              "ORDER_002",  "Order is already cancelled"),
    ORDER_CANNOT_UPDATE    (HttpStatus.UNPROCESSABLE_ENTITY,  "ORDER_003",  "Order cannot be updated in current status"),

    // ── Product ─────────────────────────────────────────────────────
    PRODUCT_NOT_FOUND      (HttpStatus.NOT_FOUND,             "PROD_001",   "Product not found"),
    PRODUCT_OUT_OF_STOCK   (HttpStatus.UNPROCESSABLE_ENTITY,  "PROD_002",   "Product is out of stock");

    private final HttpStatus httpStatus;
    private final String     code;      // mã lỗi trả về client
    private final String     message;   // message mặc định
}
```

**Quy tắc đặt code:**
- Format: `{DOMAIN}_{3 chữ số}` — ví dụ `USER_001`, `ORDER_002`.
- `COMMON_` dành cho lỗi hệ thống không thuộc domain cụ thể.
- Mỗi domain có dải số riêng, thêm vào theo thứ tự tăng dần, không tái sử dụng số đã xóa.

---

## 2. Response format chuẩn

### Success response

```json
{
  "status":    200,
  "code":      "SUCCESS",
  "message":   "Success",
  "timestamp": "2024-01-15T10:30:00",
  "data":      { "id": 1, "fullName": "Nguyen Van A" }
}
```

### Error response — lỗi thông thường

```json
{
  "status":    404,
  "code":      "USER_001",
  "message":   "User not found",
  "timestamp": "2024-01-15T10:30:00"
}
```

### Error response — lỗi validate (có `errors` map)

```json
{
  "status":    400,
  "code":      "COMMON_400",
  "message":   "Validation failed",
  "timestamp": "2024-01-15T10:30:00",
  "errors": {
    "email":    "Email không đúng định dạng",
    "fullName": "Họ tên không được để trống",
    "password": "Mật khẩu phải có ít nhất 8 ký tự"
  }
}
```

---

## 3. ApiSuccessResponse

Dùng **duy nhất** cho các response thành công từ Controller.

```java
// common/response/ApiSuccessResponse.java
@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiSuccessResponse<T> {

    private int           status;
    private String        code;
    private String        message;
    private LocalDateTime timestamp;
    private T             data;

    /** 200 OK — dùng cho GET, PUT, PATCH */
    public static <T> ApiSuccessResponse<T> of(T data) {
        return ApiSuccessResponse.<T>builder()
                .status(HttpStatus.OK.value())
                .code("SUCCESS")
                .message("Success")
                .timestamp(LocalDateTime.now())
                .data(data)
                .build();
    }

    /** Dùng khi cần chỉ định HTTP status cụ thể, ví dụ 201 Created */
    public static <T> ApiSuccessResponse<T> of(T data, HttpStatus httpStatus) {
        return ApiSuccessResponse.<T>builder()
                .status(httpStatus.value())
                .code("SUCCESS")
                .message("Success")
                .timestamp(LocalDateTime.now())
                .data(data)
                .build();
    }

    /** Dùng khi cần custom message, ví dụ "Đơn hàng đã được xác nhận" */
    public static <T> ApiSuccessResponse<T> of(T data, HttpStatus httpStatus, String message) {
        return ApiSuccessResponse.<T>builder()
                .status(httpStatus.value())
                .code("SUCCESS")
                .message(message)
                .timestamp(LocalDateTime.now())
                .data(data)
                .build();
    }
}
```

---

## 4. ApiErrorResponse

Dùng **duy nhất** cho các response lỗi từ `GlobalExceptionHandler`. Không dùng ở Controller.

```java
// common/response/ApiErrorResponse.java
@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiErrorResponse {

    private int                  status;
    private String               code;
    private String               message;
    private LocalDateTime        timestamp;
    private String               path;      // endpoint bị lỗi: "/api/v1/users/99"
    private Map<String, String>  errors;    // chỉ có khi validation lỗi

    /** Lỗi từ ErrorCode — dùng message mặc định của ErrorCode */
    public static ApiErrorResponse of(ErrorCode errorCode, String path) {
        return ApiErrorResponse.builder()
                .status(errorCode.getHttpStatus().value())
                .code(errorCode.getCode())
                .message(errorCode.getMessage())
                .timestamp(LocalDateTime.now())
                .path(path)
                .build();
    }

    /** Lỗi từ ErrorCode — override message mặc định, ví dụ "Order #1234 not found" */
    public static ApiErrorResponse of(ErrorCode errorCode, String customMessage, String path) {
        return ApiErrorResponse.builder()
                .status(errorCode.getHttpStatus().value())
                .code(errorCode.getCode())
                .message(customMessage)
                .timestamp(LocalDateTime.now())
                .path(path)
                .build();
    }

    /** Validation error — có errors map chi tiết từng field */
    public static ApiErrorResponse ofValidation(Map<String, String> errors, String path) {
        return ApiErrorResponse.builder()
                .status(HttpStatus.BAD_REQUEST.value())
                .code(ErrorCode.VALIDATION_FAILED.getCode())
                .message(ErrorCode.VALIDATION_FAILED.getMessage())
                .timestamp(LocalDateTime.now())
                .path(path)
                .errors(errors)
                .build();
    }
}
```

**Tại sao tách hai class?**
- `ApiSuccessResponse<T>` có generic `data: T` — kiểu dữ liệu rõ ràng cho IDE và Swagger.
- `ApiErrorResponse` không có `data`, chỉ có `errors` map — tránh nhầm lẫn serialize null field.
- Type-safety ở tầng Controller: compiler báo lỗi nếu dùng sai class.

---

## 5. AppException

```java
// common/exception/AppException.java
@Getter
public class AppException extends RuntimeException {

    private final ErrorCode errorCode;
    private final String    customMessage;  // null = dùng message mặc định của ErrorCode

    public AppException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode     = errorCode;
        this.customMessage = null;
    }

    /** Dùng khi cần message động, ví dụ: "Order #1234 not found" */
    public AppException(ErrorCode errorCode, String customMessage) {
        super(customMessage);
        this.errorCode     = errorCode;
        this.customMessage = customMessage;
    }
}
```

```java
// Ví dụ sử dụng trong service
public UserDTO findById(Long id) {
    return userRepository.findById(id)
            .map(userMapper::toDTO)
            .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
}

public void cancelOrder(Long orderId) {
    Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new AppException(
                    ErrorCode.ORDER_NOT_FOUND,
                    "Order #" + orderId + " not found"));

    if (order.getStatus() == OrderStatus.CANCELLED) {
        throw new AppException(ErrorCode.ORDER_ALREADY_CANCELLED);
    }
}
```

---

## 6. ValidationException — gom lỗi business từ Service

Dùng khi service cần validate nhiều điều kiện business cùng lúc và trả về **tất cả lỗi trong một response** — thay vì throw từng lỗi một khiến client phải round-trip nhiều lần.

```java
// common/exception/ValidationException.java
@Getter
public class ValidationException extends AppException {

    private final Map<String, String> fieldErrors;

    public ValidationException(Map<String, String> fieldErrors) {
        super(ErrorCode.VALIDATION_FAILED);
        this.fieldErrors = fieldErrors;
    }
}
```

**Cách dùng trong Service — gom tất cả lỗi trước, throw một lần:**

```java
// module/user/service/impl/UserServiceImpl.java
@Override
@Transactional
public UserResponse create(CreateUserRequest request) {

    Map<String, String> errors = new LinkedHashMap<>();

    if (userRepository.existsByEmail(request.email())) {
        errors.put("email", "Email này đã được sử dụng");
    }
    if (request.phone() != null && userRepository.existsByPhone(request.phone())) {
        errors.put("phone", "Số điện thoại này đã được sử dụng");
    }

    // Throw một lần duy nhất — không throw từng lỗi riêng lẻ
    if (!errors.isEmpty()) {
        throw new ValidationException(errors);
    }

    User user = userMapper.toEntity(request);
    user.setPassword(passwordEncoder.encode(request.password()));
    return userMapper.toResponse(userRepository.save(user));
}
```

**Quy tắc:**
- Luôn dùng `LinkedHashMap` để giữ thứ tự field lỗi theo thứ tự check.
- Check **tất cả** điều kiện trước khi throw — không dừng ở lỗi đầu tiên.
- Chỉ dùng `ValidationException` cho lỗi liên quan field input. Lỗi trạng thái (order đã cancel...) vẫn dùng `AppException`.

---

## 7. GlobalExceptionHandler

```java
// common/exception/GlobalExceptionHandler.java
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    // ── AppException (business logic) ─────────────────────────────
    @ExceptionHandler(AppException.class)
    public ResponseEntity<ApiErrorResponse> handleAppException(
            AppException ex, HttpServletRequest request) {
        log.warn("[{}] {}", ex.getErrorCode().getCode(), ex.getMessage());

        ApiErrorResponse body = ex.getCustomMessage() != null
                ? ApiErrorResponse.of(ex.getErrorCode(), ex.getCustomMessage(), request.getRequestURI())
                : ApiErrorResponse.of(ex.getErrorCode(), request.getRequestURI());

        return ResponseEntity
                .status(ex.getErrorCode().getHttpStatus())
                .body(body);
    }

    // ── ValidationException (business field errors từ Service) ────
    // Phải đặt TRƯỚC handler AppException.class nếu tách riêng,
    // hoặc dùng @Order để ưu tiên — vì ValidationException extends AppException
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ApiErrorResponse> handleValidationException(
            ValidationException ex, HttpServletRequest request) {
        log.warn("[COMMON_400] Business validation failed: {}", ex.getFieldErrors());
        return ResponseEntity
                .badRequest()
                .body(ApiErrorResponse.ofValidation(ex.getFieldErrors(), request.getRequestURI()));
    }

    // ── @Valid / @Validated trên @RequestBody ─────────────────────
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleValidation(
            MethodArgumentNotValidException ex, HttpServletRequest request) {

        Map<String, String> errors = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .collect(Collectors.toMap(
                        FieldError::getField,
                        e -> e.getDefaultMessage() != null ? e.getDefaultMessage() : "Invalid value",
                        (first, second) -> first   // giữ lỗi đầu tiên nếu field validate nhiều lần
                ));

        log.warn("[COMMON_400] Validation failed: {}", errors);

        return ResponseEntity
                .badRequest()
                .body(ApiErrorResponse.ofValidation(errors, request.getRequestURI()));
    }

    // ── @RequestParam / @PathVariable validation ──────────────────
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleConstraintViolation(
            ConstraintViolationException ex, HttpServletRequest request) {

        Map<String, String> errors = ex.getConstraintViolations()
                .stream()
                .collect(Collectors.toMap(
                        v -> {
                            String path = v.getPropertyPath().toString();
                            // lấy tên field cuối cùng: "createUser.email" → "email"
                            return path.contains(".")
                                    ? path.substring(path.lastIndexOf('.') + 1)
                                    : path;
                        },
                        ConstraintViolation::getMessage,
                        (first, second) -> first
                ));

        return ResponseEntity
                .badRequest()
                .body(ApiErrorResponse.ofValidation(errors, request.getRequestURI()));
    }

    // ── Spring Security AccessDeniedException ─────────────────────
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiErrorResponse> handleAccessDenied(
            AccessDeniedException ex, HttpServletRequest request) {
        log.warn("[AUTH_002] Access denied: {}", ex.getMessage());
        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(ApiErrorResponse.of(ErrorCode.FORBIDDEN, request.getRequestURI()));
    }

    // ── Fallback — không để lộ stack trace ra client ──────────────
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleGeneral(
            Exception ex, HttpServletRequest request) {
        log.error("[COMMON_500] Unexpected error", ex);
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiErrorResponse.of(ErrorCode.INTERNAL_SERVER_ERROR, request.getRequestURI()));
    }
}
```

---

## 8. Ví dụ response thực tế

**Luồng tạo user — lỗi format (`@Valid`):**
```
POST /api/v1/users  { "email": "bad-email", "password": "123" }
→ @Valid bắt ở Controller, chưa vào Service
```
```json
{
  "status": 400, "code": "COMMON_400", "message": "Validation failed",
  "timestamp": "2024-01-15T10:30:00", "path": "/api/v1/users",
  "errors": {
    "email":    "Email không đúng định dạng",
    "password": "Mật khẩu phải có ít nhất 8 ký tự"
  }
}
```

**Luồng tạo user — lỗi business (`ValidationException`):**
```
POST /api/v1/users  { "email": "a@example.com", "phone": "0901234567", "password": "12345678" }
→ @Valid pass, vào Service → check DB → email + phone đều trùng → throw ValidationException một lần
```
```json
{
  "status": 400, "code": "COMMON_400", "message": "Validation failed",
  "timestamp": "2024-01-15T10:30:00", "path": "/api/v1/users",
  "errors": {
    "email": "Email này đã được sử dụng",
    "phone": "Số điện thoại này đã được sử dụng"
  }
}
```

**Lỗi trạng thái (`AppException`) — không liên quan field:**
```json
{ "status": 409, "code": "ORDER_002", "message": "Order is already cancelled", "timestamp": "2024-01-15T10:30:00", "path": "/api/v1/orders/5/cancel" }
```

**Resource không tồn tại:**
```json
{ "status": 404, "code": "USER_001", "message": "User not found", "timestamp": "2024-01-15T10:30:00", "path": "/api/v1/users/999" }
```

**Thành công:**
```json
{
  "status": 200, "code": "SUCCESS", "message": "Success",
  "timestamp": "2024-01-15T10:30:00",
  "data": { "id": 1, "fullName": "Nguyen Van A", "email": "a@example.com" }
}
```

---

## 9. HTTP Status sử dụng

| Code | Dùng khi                                  |
|------|-------------------------------------------|
| 200  | Success (GET, PUT, PATCH)                 |
| 201  | Created (POST tạo resource mới)           |
| 204  | No content (DELETE)                       |
| 400  | Validation error, bad request             |
| 401  | Chưa xác thực (thiếu/sai/hết hạn token) |
| 403  | Không có quyền truy cập                  |
| 404  | Resource không tồn tại                    |
| 409  | Conflict (duplicate, state conflict)      |
| 422  | Logic validation (sai trạng thái)         |
| 500  | Lỗi server không xử lý được              |

---

## 10. Frontend — TypeScript types

```ts
// types/api.ts
export interface ApiSuccessResponse<T> {
  status:    number;
  code:      'SUCCESS';
  message:   string;
  timestamp: string;
  data:      T;
}

export interface ApiErrorResponse {
  status:    number;
  code:      string;
  message:   string;
  timestamp: string;
  path:      string;             // endpoint bị lỗi
  errors?:   Record<string, string>;  // chỉ có khi validation lỗi
}
```

---

## 11. Frontend — Error handler utils

```ts
// utils/errorHandler.ts
import axios from 'axios';
import type { ApiErrorResponse } from '@/types/api';

const getApiError = (error: unknown): ApiErrorResponse | null => {
  if (axios.isAxiosError(error)) {
    return error.response?.data as ApiErrorResponse ?? null;
  }
  return null;
};

export const extractErrorMessage = (error: unknown): string => {
  return getApiError(error)?.message
      ?? (error instanceof Error ? error.message : 'Có lỗi xảy ra, vui lòng thử lại');
};

export const extractErrorCode = (error: unknown): string | null => {
  return getApiError(error)?.code ?? null;
};

/** Trả về map { fieldName: errorMessage } — dùng để set lỗi vào form */
export const extractValidationErrors = (error: unknown): Record<string, string> => {
  return getApiError(error)?.errors ?? {};
};
```

---

## 12. Frontend — Sử dụng trong component

Frontend xử lý **một đoạn code duy nhất** cho cả lỗi format (`@Valid`) lẫn lỗi business (`ValidationException`) — vì cả hai đều trả về cùng format `errors` map:

```tsx
// Ví dụ với react-hook-form
const { setError, handleSubmit } = useForm<CreateUserRequest>();

const onSubmit = async (data: CreateUserRequest) => {
  try {
    await userService.create(data);
    toast.success('Tạo người dùng thành công');
  } catch (error) {

    // Xử lý một chỗ — không cần biết lỗi từ @Valid hay từ Service
    const validationErrors = extractValidationErrors(error);
    if (Object.keys(validationErrors).length > 0) {
      Object.entries(validationErrors).forEach(([field, message]) => {
        setError(field as keyof CreateUserRequest, { message });
      });
      return;
    }

    // Fallback: lỗi không liên quan field (404, 500...)
    toast.error(extractErrorMessage(error));
  }
};
```

---

## 13. Frontend — UI feedback chuẩn

| Trạng thái     | Hiển thị                                           |
|----------------|----------------------------------------------------|
| Loading        | Spinner hoặc skeleton loader                       |
| Success        | Toast notification (auto-dismiss 3s)               |
| Validation err | Inline dưới mỗi field — dùng `errors` map          |
| Business error | Toast notification                                 |
| 401            | Redirect về trang login (tự động qua interceptor)  |
| 403            | Trang 403 hoặc ẩn UI element                      |
| 404            | Trang 404 hoặc empty state                         |
| Network error  | Toast "Không có kết nối internet"                 |

- Không `alert()` — luôn dùng toast hoặc inline message.
- Không để form bị freeze khi đang submit — disable button + show spinner.
- Dùng `code` để xử lý logic đặc biệt ở frontend, dùng `message` để hiển thị cho người dùng.
