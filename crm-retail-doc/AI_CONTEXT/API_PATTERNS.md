# API_PATTERNS.md — REST API Patterns

> Đọc file này khi tạo endpoint mới hoặc tích hợp API từ frontend.

---

## Response format chuẩn (BẮT BUỘC áp dụng mọi endpoint)

### Success
```json
{
  "status":    200,
  "code":      "SUCCESS",
  "message":   "Success",
  "timestamp": "2024-01-15T10:30:00",
  "data":      { ... }
}
```

### Error
```json
{
  "status":    404,
  "code":      "USER_001",
  "message":   "User not found",
  "timestamp": "2024-01-15T10:30:00",
  "path":      "/api/v1/users/99"
}
```

### Validation error — lỗi format (`@Valid`)
```json
{
  "status":    400,
  "code":      "COMMON_400",
  "message":   "Validation failed",
  "timestamp": "2024-01-15T10:30:00",
  "path":      "/api/v1/users",
  "errors": {
    "email":    "Email không đúng định dạng",
    "fullName": "Họ tên không được để trống"
  }
}
```

### Validation error — lỗi business (`ValidationException` từ Service)
```json
{
  "status":    400,
  "code":      "COMMON_400",
  "message":   "Validation failed",
  "timestamp": "2024-01-15T10:30:00",
  "path":      "/api/v1/users",
  "errors": {
    "email": "Email này đã được sử dụng",
    "phone": "Số điện thoại này đã được sử dụng"
  }
}
```

> Cả hai loại lỗi trả về **cùng format** `errors` map — frontend xử lý một chỗ duy nhất. Chi tiết xem `ERROR_HANDLING.md §6`.

---

## Java implementation

Response được tách thành hai class riêng biệt. Chi tiết implementation xem `ERROR_HANDLING.md`.

```java
// common/response/ApiSuccessResponse.java  — dùng ở Controller
// common/response/ApiErrorResponse.java    — dùng ở GlobalExceptionHandler
```

**Sử dụng ở Controller:**
```java
// GET — 200 OK
return ResponseEntity.ok(ApiSuccessResponse.of(userDTO));

// POST — 201 Created
return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiSuccessResponse.of(createdDTO));

// POST — 201 + custom message
return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiSuccessResponse.of(createdDTO, HttpStatus.CREATED, "Tạo đơn hàng thành công"));

// DELETE — 204 No Content (không có body)
return ResponseEntity.noContent().build();
```

**Không bao giờ** dùng `ApiErrorResponse` ở Controller — lỗi phải đi qua `GlobalExceptionHandler`.

---

## HTTP method → action mapping

| Method | Path                  | Action            | Response         |
|--------|-----------------------|-------------------|------------------|
| GET    | `/api/v1/users`       | Lấy danh sách     | 200 + Page data  |
| GET    | `/api/v1/users/{id}`  | Lấy theo ID       | 200 + object     |
| POST   | `/api/v1/users`       | Tạo mới           | 201 + object     |
| PUT    | `/api/v1/users/{id}`  | Cập nhật toàn bộ  | 200 + object     |
| PATCH  | `/api/v1/users/{id}`  | Cập nhật một phần | 200 + object     |
| DELETE | `/api/v1/users/{id}`  | Xóa               | 204 (no body)    |

---

## Pagination response format

```json
{
  "status":  200,
  "code":    "SUCCESS",
  "message": "Success",
  "timestamp": "2024-01-15T10:30:00",
  "data": {
    "content":       [ ... ],
    "totalElements": 100,
    "totalPages":    5,
    "size":          20,
    "number":        0,
    "first":         true,
    "last":          false
  }
}
```

Query params chuẩn: `?page=0&size=20&sortBy=createdAt&direction=DESC`

---

## Versioning

- Luôn có version trong URL: `/api/v1/...`
- Khi breaking change: tạo `/api/v2/...`, giữ v1 trong thời gian chuyển đổi.

---

## Security headers (cấu hình trong Spring Security)

```
Content-Type:  application/json
Authorization: Bearer {jwt_token}
```

- Không bao giờ trả token trong response body của login thành công một cách không cần thiết (chỉ trả `access_token` + `refresh_token`).
- Refresh token lưu HttpOnly Cookie, access token lưu memory (frontend).

---

## TypeScript types (tham chiếu)

```ts
// types/api.ts — full definition ở ERROR_HANDLING.md §9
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
  path:      string;
  errors?:   Record<string, string>;
}
```

**Service call pattern ở frontend:**
```ts
// services/userService.ts
import type { ApiSuccessResponse } from '@/types/api';
import type { UserDTO, CreateUserRequest } from '@/types/user';

export const userService = {
  findById: (id: number) =>
    axios.get<ApiSuccessResponse<UserDTO>>(`/api/v1/users/${id}`)
         .then(res => res.data.data),

  create: (payload: CreateUserRequest) =>
    axios.post<ApiSuccessResponse<UserDTO>>('/api/v1/users', payload)
         .then(res => res.data.data),
};
```

Lỗi từ Axios interceptor sẽ có type `ApiErrorResponse` — xem `ERROR_HANDLING.md §10` để xử lý.
