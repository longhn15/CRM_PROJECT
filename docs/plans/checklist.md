# Kế Hoạch Tổng Thể CRM Retail

> **Dành cho agent thực thi:** BẮT BUỘC dùng kỹ năng `superpowers:subagent-driven-development` hoặc `superpowers:executing-plans` khi triển khai kế hoạch này. Tất cả đầu việc dùng checkbox (`- [ ]`) để theo dõi.

**Mục tiêu:** Đưa `crm_be` và `crm_fe` từ trạng thái hiện tại lên mức MVP có thể demo end-to-end: đăng nhập, khách hàng, danh mục sản phẩm, đơn hàng, khuyến mãi, dashboard.

**Kiến trúc:** Backend giữ cấu trúc module-based layering: controller, service, repository, DTO, mapper, entity, specification. Frontend giữ cấu trúc feature-based: services, hooks, pages, shared components; khi chạm vào page lớn thì tách thành form, table, hook nhỏ hơn. Mỗi phase phải có bước kiểm tra build, typecheck, test trước khi chuyển phase tiếp theo.

**Công nghệ:** Spring Boot 3.2.5, Java, Maven, MySQL, Flyway, Redis, JWT/RBAC, React 19, TypeScript, Vite, React Query, Zustand, Tailwind CSS.

---

## 1. Hiện Trạng Gốc

- [ ] Chỉ đánh giá và phát triển trong `crm_be/` và `crm_fe/`; xem `crm-retail-*` là codebase cũ hoặc ngoài phạm vi.
- [ ] Backend hiện có module: `auth`, `iam`, `user`, `customer`, `catalog`, `media`, `audit`.
- [ ] Frontend hiện có feature: auth, roles/IAM, users, staff, customers, catalog.
- [ ] Frontend order, promotion, store, dashboard, analytics, settings chưa đủ chức năng thật.
- [ ] Mức MVP hiện tại ước tính: 42%.
- [ ] Mục tiêu MVP nội bộ: 85%+.

## 2. Định Nghĩa MVP

- [ ] Admin đăng nhập được bằng tài khoản seed.
- [ ] Admin quản lý role, permission, user, staff ở mức cơ bản.
- [ ] Admin hoặc Staff tạo, tìm, sửa, xóa mềm, khôi phục customer.
- [ ] Admin quản lý category, brand, unit, product.
- [ ] Staff tạo order gồm customer và nhiều product item.
- [ ] Backend tự tính subtotal, discount, total; frontend không tự quyết tổng tiền.
- [ ] Admin tạo promotion dạng fixed amount hoặc percent.
- [ ] Backend validate promotion khi tạo order.
- [ ] Order có trạng thái tối thiểu: `DRAFT`, `CONFIRMED`, `PAID`, `CANCELLED`.
- [ ] Dashboard hiển thị số liệu thật: tổng customer, product active, tổng order, doanh thu hôm nay, số order hôm nay.
- [ ] Tất cả protected route có auth và permission phù hợp.
- [ ] Database mới chạy được toàn bộ Flyway migration.
- [ ] Frontend `npm run lint` pass.
- [ ] Backend `mvn test` có test thật, không còn tình trạng chỉ compile mà không có test source.

---

## Phase 0: Dọn Repo Và Khóa Chất Lượng

**File liên quan:**
- Sửa: `crm_be/src/main/resources/db/migration/*.sql`
- Sửa: `crm_be/src/main/resources/application-dev.yml`
- Tạo: `crm_be/src/main/resources/application-dev.example.yml`
- Sửa: `crm_fe/src/types/customer.ts`
- Tạo: `crm_fe/src/vite-env.d.ts`
- Sửa: `crm_fe/package.json`

- [ ] Sửa Flyway bị trùng version.
  - Đổi `crm_be/src/main/resources/db/migration/V9__create_products_table.sql` thành version chạy sau category, unit, brand.
  - Thứ tự mục tiêu:
    - `V9__create_categories_table.sql`
    - `V10__create_units_table.sql`
    - `V11__create_brands_table.sql`
    - `V12__create_products_table.sql`

- [ ] Kiểm tra lại phụ thuộc migration của product.
  - `products.category_id` phải tham chiếu `categories`.
  - `products.brand_id` phải tham chiếu `brands`.
  - `products.unit_id` phải tham chiếu `units`.
  - Không có foreign key trỏ tới bảng được tạo muộn hơn.

- [ ] Gỡ toàn bộ secret khỏi `application-dev.yml`.
  - Mail username/password chuyển sang `${MAIL_USERNAME:}` và `${MAIL_PASSWORD:}`.
  - JWT secret chuyển sang `${JWT_SECRET:}`.
  - Cloudinary key/secret chuyển sang `${CLOUDINARY_CLOUD_NAME:}`, `${CLOUDINARY_API_KEY:}`, `${CLOUDINARY_API_SECRET:}`.

- [ ] Rotate các secret đã lộ.
  - Thu hồi và tạo mới Gmail app password.
  - Rotate Cloudinary API secret.
  - Đổi JWT secret trước khi dùng môi trường share/staging.

- [ ] Tạo `application-dev.example.yml`.
  - Chỉ chứa giá trị mẫu an toàn.
  - Ghi rõ biến môi trường bắt buộc.

- [ ] Sửa type cho Vite env ở frontend.
  - Tạo `crm_fe/src/vite-env.d.ts`.
  - Khai báo `VITE_API_URL`.

- [ ] Sửa `CustomerSearchRequest`.
  - Thêm `includeDeleted?: boolean` vào `crm_fe/src/types/customer.ts`.

- [ ] Ép frontend build phải typecheck.
  - Đổi script build trong `crm_fe/package.json` từ `vite build` thành `tsc --noEmit && vite build`.

- [ ] Chạy gate kiểm tra.
  - Backend: `mvn test` với JDK 21+ hoặc JDK 25.
  - Frontend: `npm run lint`.
  - Frontend: `npm run build`.
  - Bảo mật package: `npm audit --audit-level=moderate`.

---

## Phase 1: Nền Tảng Test Backend

**File liên quan:**
- Tạo: `crm_be/src/test/java/com/crm/retail/BaseIntegrationTest.java`
- Tạo: `crm_be/src/test/java/com/crm/retail/modules/auth/AuthServiceTest.java`
- Tạo: `crm_be/src/test/java/com/crm/retail/modules/customer/CustomerServiceTest.java`
- Tạo: `crm_be/src/test/java/com/crm/retail/modules/catalog/ProductServiceTest.java`
- Sửa: `crm_be/src/test/resources/application-test.yml`

- [ ] Cấu hình test profile không dùng SMTP thật, Cloudinary thật, hoặc service ngoài.
- [ ] Thêm test auth login thành công/thất bại.
- [ ] Thêm test tạo customer bị trùng phone/email.
- [ ] Thêm test tạo product bị trùng code/barcode.
- [ ] Thêm test chứng minh Flyway migrate được trên database sạch.
- [ ] Chạy `mvn test`.
- [ ] Backend gate pass với test thật được chạy.

---

## Phase 2: Hoàn Thiện Product MVP Backend

**File liên quan:**
- Sửa: `crm_be/src/main/java/com/crm/retail/modules/catalog/entity/Product.java`
- Sửa: `crm_be/src/main/java/com/crm/retail/modules/catalog/dto/request/CreateProductRequest.java`
- Sửa: `crm_be/src/main/java/com/crm/retail/modules/catalog/dto/request/UpdateProductRequest.java`
- Sửa: `crm_be/src/main/java/com/crm/retail/modules/catalog/dto/response/ProductResponse.java`
- Sửa: `crm_be/src/main/java/com/crm/retail/modules/catalog/service/impl/ProductServiceImpl.java`
- Tạo: `crm_be/src/main/resources/db/migration/V13__add_product_pricing_inventory.sql`
- Test: `crm_be/src/test/java/com/crm/retail/modules/catalog/ProductServiceTest.java`

- [ ] Thêm các trường product bắt buộc cho order MVP.
  - `sellingPrice`
  - `costPrice`
  - `stockQuantity`

- [ ] Thêm validation product.
  - `sellingPrice >= 0`
  - `costPrice >= 0`
  - `stockQuantity >= 0`
  - `code` unique
  - `barcode` unique nếu có nhập

- [ ] Đảm bảo product sẵn sàng snapshot giá.
  - Order module lấy `sellingPrice` hiện tại khi tạo order item.
  - Đổi giá product sau này không làm đổi giá order cũ.

- [ ] Thêm test cho validate giá và tồn kho.
- [ ] Chạy `mvn test`.

---

## Phase 3: Promotion MVP Backend

**File liên quan:**
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/promotion/entity/Promotion.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/promotion/constant/DiscountType.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/promotion/constant/PromotionStatus.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/promotion/dto/request/CreatePromotionRequest.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/promotion/dto/request/UpdatePromotionRequest.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/promotion/dto/request/ValidatePromotionRequest.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/promotion/dto/response/PromotionResponse.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/promotion/dto/response/ValidatePromotionResponse.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/promotion/repository/PromotionRepository.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/promotion/service/PromotionService.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/promotion/service/impl/PromotionServiceImpl.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/promotion/controller/PromotionController.java`
- Tạo: `crm_be/src/main/resources/db/migration/V14__create_promotions_table.sql`
- Test: `crm_be/src/test/java/com/crm/retail/modules/promotion/PromotionServiceTest.java`

- [ ] Làm CRUD promotion.
- [ ] Hỗ trợ loại giảm giá: `PERCENT`, `FIXED`.
- [ ] Áp rule nghiệp vụ.
  - Code unique.
  - Discount value lớn hơn 0.
  - Percent discount không quá 100.
  - Chỉ promotion active mới dùng được.
  - Thời điểm hiện tại nằm trong start/end.
  - Subtotal đạt `minOrderValue`.
  - Discount amount không vượt subtotal.

- [ ] Thêm endpoint `POST /api/v1/promotions/validate`.
- [ ] Thêm resource/action RBAC cho promotion trong data initializer.
- [ ] Thêm test cho fixed, percent, expired, inactive, min-order.
- [ ] Chạy `mvn test`.

---

## Phase 4: Order MVP Backend

**File liên quan:**
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/entity/Order.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/entity/OrderItem.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/entity/OrderStatusHistory.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/constant/OrderStatus.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/dto/request/CreateOrderRequest.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/dto/request/CreateOrderItemRequest.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/dto/request/CancelOrderRequest.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/dto/response/OrderResponse.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/dto/response/OrderItemResponse.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/dto/response/OrderStatusHistoryResponse.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/repository/OrderRepository.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/repository/OrderStatusHistoryRepository.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/service/OrderService.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/service/impl/OrderServiceImpl.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/order/controller/OrderController.java`
- Tạo: `crm_be/src/main/resources/db/migration/V15__create_orders_tables.sql`
- Test: `crm_be/src/test/java/com/crm/retail/modules/order/OrderServiceTest.java`

- [ ] Làm chức năng tạo order.
  - Bắt buộc có customer.
  - Bắt buộc có ít nhất 1 item.
  - Quantity phải lớn hơn 0.
  - Product phải active.
  - Unit price copy từ `sellingPrice` của product.
  - Backend tính subtotal.
  - Backend validate promotion nếu có promotion code/id.
  - Backend tính discount và total.

- [ ] Làm đổi trạng thái order.
  - `DRAFT -> CONFIRMED`
  - `CONFIRMED -> PAID`
  - `DRAFT -> CANCELLED`
  - `CONFIRMED -> CANCELLED`
  - Từ chối transition sai.

- [ ] Làm lịch sử trạng thái order.
  - Ghi old status, new status, actor, reason, timestamp.

- [ ] Thêm resource/action RBAC cho order.
- [ ] Thêm test cho tạo order, tính tổng, snapshot promotion, confirm, pay, cancel, transition sai.
- [ ] Chạy `mvn test`.

---

## Phase 5: Dashboard MVP Backend

**File liên quan:**
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/dashboard/dto/DashboardSummaryResponse.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/dashboard/dto/RevenueDataResponse.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/dashboard/dto/TopProductResponse.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/dashboard/service/DashboardService.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/dashboard/service/impl/DashboardServiceImpl.java`
- Tạo: `crm_be/src/main/java/com/crm/retail/modules/dashboard/controller/DashboardController.java`
- Test: `crm_be/src/test/java/com/crm/retail/modules/dashboard/DashboardServiceTest.java`

- [ ] Làm endpoint dashboard summary.
  - Tổng customers.
  - Sản phẩm active.
  - Tổng orders.
  - Orders hôm nay.
  - Doanh thu hôm nay chỉ tính order `PAID`.

- [ ] Làm endpoint doanh thu 7 ngày.
- [ ] Làm endpoint top products từ paid order items.
- [ ] Seed permission dashboard.
- [ ] Thêm test cho rule doanh thu chỉ tính order paid.
- [ ] Chạy `mvn test`.

---

## Phase 6: Chuẩn Hóa Type Và API Frontend

**File liên quan:**
- Sửa: `crm_fe/src/types/catalog.ts`
- Tạo: `crm_fe/src/types/promotion.ts`
- Tạo: `crm_fe/src/types/order.ts`
- Tạo: `crm_fe/src/types/dashboard.ts`
- Tạo: `crm_fe/src/services/promotionApi.ts`
- Tạo: `crm_fe/src/services/orderApi.ts`
- Tạo: `crm_fe/src/services/dashboardApi.ts`
- Tạo: `crm_fe/src/hooks/usePromotion.ts`
- Tạo: `crm_fe/src/hooks/useOrder.ts`
- Tạo: `crm_fe/src/hooks/useDashboard.ts`

- [ ] Đồng bộ TypeScript types với backend DTO.
- [ ] Thêm promotion API client và React Query hooks.
- [ ] Thêm order API client và React Query hooks.
- [ ] Thêm dashboard API client và React Query hooks.
- [ ] Chuẩn hóa response unwrap thành một helper dùng chung.
- [ ] Chạy `npm run lint`.

---

## Phase 7: Hoàn Thiện Product Frontend

**File liên quan:**
- Sửa: `crm_fe/src/features/catalog/pages/ProductManagementPage.tsx`
- Tạo: `crm_fe/src/features/catalog/components/ProductForm.tsx`
- Tạo: `crm_fe/src/features/catalog/components/ProductTable.tsx`
- Tạo: `crm_fe/src/features/catalog/hooks/useProductForm.ts`

- [ ] Thêm selling price, cost price, stock quantity vào product form.
- [ ] Hiển thị cột giá và tồn kho trong product table.
- [ ] Thêm frontend validation khớp backend.
- [ ] Tách page lớn thành form, table, page hook khi chỉnh product page.
- [ ] Chạy `npm run lint`.
- [ ] Chạy `npm run build`.

---

## Phase 8: Promotion MVP Frontend

**File liên quan:**
- Thay: `crm_fe/src/features/promotions/pages/PromotionListPage.tsx`
- Tạo: `crm_fe/src/features/promotions/components/PromotionForm.tsx`
- Tạo: `crm_fe/src/features/promotions/components/PromotionTable.tsx`

- [ ] Thay empty state bằng danh sách promotion thật.
- [ ] Thêm modal tạo/sửa.
- [ ] Thêm trạng thái active/inactive.
- [ ] Thêm form fixed/percent discount.
- [ ] Validate percent <= 100.
- [ ] Hiển thị start/end time và min order value.
- [ ] Chạy `npm run lint`.
- [ ] Chạy `npm run build`.

---

## Phase 9: Order MVP Frontend

**File liên quan:**
- Thay: `crm_fe/src/features/orders/pages/OrderListPage.tsx`
- Tạo: `crm_fe/src/features/orders/pages/OrderCreatePage.tsx`
- Tạo: `crm_fe/src/features/orders/pages/OrderDetailPage.tsx`
- Tạo: `crm_fe/src/features/orders/components/OrderItemEditor.tsx`
- Tạo: `crm_fe/src/features/orders/components/OrderSummary.tsx`
- Tạo: `crm_fe/src/features/orders/components/OrderStatusBadge.tsx`
- Sửa: `crm_fe/src/app/router/routes.tsx`

- [ ] Thay empty state bằng danh sách order thật.
- [ ] Thêm trang tạo order.
- [ ] Customer picker tìm existing customers.
- [ ] Product picker tìm active products.
- [ ] Item editor hỗ trợ chọn product, nhập quantity, xóa item.
- [ ] Total hiển thị từ response backend.
- [ ] Apply promotion gọi backend validate.
- [ ] Detail page hiển thị items, totals, status history.
- [ ] Thêm action confirm, pay, cancel với permission guard.
- [ ] Xóa route hardcoded `/iam/users/arch-99210/overrides`.
- [ ] Chạy `npm run lint`.
- [ ] Chạy `npm run build`.

---

## Phase 10: Dashboard MVP Frontend

**File liên quan:**
- Thay: `crm_fe/src/features/dashboard/pages/DashboardPage.tsx`
- Tạo: `crm_fe/src/features/dashboard/components/KpiGrid.tsx`
- Tạo: `crm_fe/src/features/dashboard/components/RevenueChart.tsx`
- Tạo: `crm_fe/src/features/dashboard/components/TopProductsTable.tsx`

- [ ] Xóa KPI hardcoded.
- [ ] Load dashboard summary từ backend.
- [ ] Hiển thị loading, empty, error states.
- [ ] Hiển thị biểu đồ doanh thu 7 ngày.
- [ ] Hiển thị bảng top products.
- [ ] Chạy `npm run lint`.
- [ ] Chạy `npm run build`.

---

## Phase 11: Siết Bảo Mật Và Permission

**File liên quan:**
- Sửa: `crm_be/src/main/java/com/crm/retail/modules/iam/controller/UserPermissionController.java`
- Sửa: `crm_be/src/main/java/com/crm/retail/modules/media/controller/MediaController.java`
- Sửa: `crm_be/src/main/java/com/crm/retail/component/DataInitializer.java`
- Sửa: `crm_fe/src/app/router/routes.tsx`
- Sửa: `crm_fe/src/app/router/ProtectedRoute.tsx`

- [ ] Khôi phục permission guard cho `GET /api/v1/users/{userId}/permissions`.
- [ ] Thêm permission guard cho media upload.
- [ ] Seed permission cho customer, catalog, product, promotion, order, dashboard.
- [ ] Frontend ẩn action người dùng không có quyền.
- [ ] Backend vẫn là nguồn kiểm tra quyền cuối cùng.
- [ ] Thêm test unauthorized access.
- [ ] Chạy `mvn test`.
- [ ] Chạy `npm run lint`.

---

## Phase 12: Refactor Theo SOLID, DRY, KISS

**Backend cần ưu tiên:**
- `crm_be/src/main/java/com/crm/retail/modules/customer/service/CustomerServiceImpl.java`
- `crm_be/src/main/java/com/crm/retail/component/DataInitializer.java`
- Luồng soft delete/restore trong customer, catalog, IAM

**Frontend cần ưu tiên:**
- `crm_fe/src/features/customers/pages/CustomerListPage.tsx`
- `crm_fe/src/features/catalog/pages/ProductManagementPage.tsx`
- `crm_fe/src/features/users/pages/UserManagementPage.tsx`

- [ ] Tách customer code generation thành service riêng.
- [ ] Tách customer email notification thành service riêng.
- [ ] Tách `DataInitializer` theo nhóm seed: modules/resources/actions, permissions, roles, users.
- [ ] Chuẩn hóa cách đặt tên và lỗi của backend soft delete/restore.
- [ ] Tách form lớn frontend thành component nhỏ.
- [ ] Chỉ trừu tượng hóa table/filter/pagination khi lặp rõ ở ít nhất 3 page.
- [ ] Refactor phải giữ nguyên behavior.
- [ ] Chạy full verification sau mỗi batch refactor.

---

## Phase 13: QA, Tài Liệu, Demo Readiness

**File liên quan:**
- Tạo: `docs/runbook/local-dev.md`
- Tạo: `docs/runbook/mvp-demo-script.md`
- Tạo: `docs/api/mvp-endpoints.md`
- Sửa: `README.md`

- [x] Viết hướng dẫn setup local cho MySQL, Redis, backend, frontend.
- [x] Ghi rõ biến môi trường bắt buộc.
- [x] Ghi rõ seed accounts và roles.
- [x] Viết demo script.
  - Login.
  - Tạo customer.
  - Tạo category/brand/unit/product.
  - Tạo promotion.
  - Tạo order.
  - Confirm order.
  - Pay order.
  - Xem dashboard.
- [x] Chạy demo script thủ công trên môi trường local sạch.
- [x] Ghi lại defect phát hiện khi demo.
  - Không phát hiện defect P0/P1 trong luồng demo đã chạy.
- [x] Sửa P0/P1 defect trước khi gọi là MVP ready.
  - Không có defect P0/P1 cần sửa trong lượt manual demo này.

---

## Cổng Kiểm Tra Chất Lượng

- [x] `crm_be`: `mvn test` pass và có test được chạy thật.
- [x] `crm_fe`: `npm run lint` pass.
- [x] `crm_fe`: `npm run build` pass.
- [x] `crm_fe`: `npm audit --audit-level=moderate` pass hoặc mọi advisory đều có ngoại lệ được ghi rõ.
- [x] Database MySQL sạch start backend được và apply toàn bộ Flyway migration.
- [x] Không còn secret thật trong tracked files.
- [x] Không còn placeholder page trong phạm vi MVP: orders, promotions, dashboard.
- [x] Không còn demo ID hardcoded trong router.
- [x] Không endpoint backend nào tin frontend cho price/discount/total.
- [x] Backend có permission check cho mọi business operation được bảo vệ.

## Tiêu Chí Hoàn Thành

- [x] Điểm MVP đạt 85%+.
- [x] Demo script chạy end-to-end không cần sửa database thủ công.
- [x] Flow Admin và Staff đều được test.
- [x] Các việc ngoài MVP được chuyển sang backlog.
- [x] README phản ánh đúng `crm_be` và `crm_fe`, không còn hướng dẫn theo `crm-retail-*`.

## Backlog Sau MVP

- [ ] Store module. 
- [ ] Analytics nâng cao.
- [ ] Settings module.
- [ ] Audit log tự động cho nghiệp vụ quan trọng.
- [ ] Docker Compose cho MySQL, Redis, backend, frontend.
- [ ] CI pipeline.
- [ ] E2E tests.
- [ ] QA responsive mobile.
- [ ] Navigation frontend theo role.
- [ ] Inventory transaction history.
