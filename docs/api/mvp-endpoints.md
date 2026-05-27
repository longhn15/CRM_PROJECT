# MVP API Endpoints

Tài liệu này tóm tắt các endpoint cốt lõi phục vụ demo MVP.

## Auth

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/verify-otp`
- `POST /api/v1/auth/reset-password`
- `POST /api/v1/auth/setup-password`
- `GET /api/v1/auth/me`

## Customers

- `GET /api/v1/customers`
- `GET /api/v1/customers/{id}`
- `POST /api/v1/customers`
- `PUT /api/v1/customers/{id}`
- `DELETE /api/v1/customers/{id}`
- `POST /api/v1/customers/{id}/restore`
- `GET /api/v1/customers/check/code/{code}`
- `GET /api/v1/customers/check/email/{email}`

## Catalog

### Categories

- `GET /api/v1/catalog/categories/search`
- `GET /api/v1/catalog/categories/{id}`
- `PUT /api/v1/catalog/categories/{id}`
- `DELETE /api/v1/catalog/categories/{id}`
- `POST /api/v1/catalog/categories/{id}/restore`

### Brands

- `GET /api/v1/catalog/brands/search`
- `GET /api/v1/catalog/brands/{id}`
- `PUT /api/v1/catalog/brands/{id}`
- `DELETE /api/v1/catalog/brands/{id}`
- `POST /api/v1/catalog/brands/{id}/restore`

### Units

- `GET /api/v1/catalog/units/search`
- `GET /api/v1/catalog/units/{id}`
- `PUT /api/v1/catalog/units/{id}`
- `DELETE /api/v1/catalog/units/{id}`
- `POST /api/v1/catalog/units/{id}/restore`

### Products

- `GET /api/v1/catalog/products/search`
- `GET /api/v1/catalog/products/{id}`
- `PUT /api/v1/catalog/products/{id}`
- `DELETE /api/v1/catalog/products/{id}`
- `POST /api/v1/catalog/products/{id}/restore`

## Promotions

- `POST /api/v1/promotions/validate`
- `GET /api/v1/promotions/{id}`
- `PUT /api/v1/promotions/{id}`
- `DELETE /api/v1/promotions/{id}`

## Orders

- `GET /api/v1/orders/{id}`
- `GET /api/v1/orders/{id}/histories`

## Dashboard

- `GET /api/v1/dashboard/summary`
- `GET /api/v1/dashboard/revenue?days=7`
- `GET /api/v1/dashboard/top-products?limit=5`

## IAM And Users

- `GET /api/v1/users/search`
- `GET /api/v1/users/{id}`
- `PUT /api/v1/users/{id}`
- `DELETE /api/v1/users/{id}`
- `POST /api/v1/users/{id}/restore`
- `POST /api/v1/users/{userId}/resend-setup-email`
- `GET /api/v1/users/statistics`
- `GET /api/v1/users/{userId}/permissions`
- `POST /api/v1/users/{userId}/permissions`
- `GET /api/v1/users/{userId}/roles`
- `POST /api/v1/users/{userId}/roles`

## Media

- `POST /api/v1/media/upload`

## Notes

- Các endpoint được bảo vệ bằng JWT và permission check ở backend.
- Frontend chỉ dùng dữ liệu từ backend để hiển thị, không tự tính giá trị nhạy cảm như price, discount hoặc total.
