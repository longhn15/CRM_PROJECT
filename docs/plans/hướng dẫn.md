# Hướng Dẫn Chi Tiết Đạt MVP Cho CRM Retail

> **Ghi chú thuật ngữ:** Bạn ghi “MVC”, nhưng theo toàn bộ ngữ cảnh trước đó mục tiêu là “MVP” - Minimum Viable Product. Tài liệu này hướng dẫn đạt MVP. Nếu bạn muốn tài liệu riêng về kiến trúc MVC, cần tách thành tài liệu khác.

## 1. Mục Tiêu Cuối Cùng

Mục tiêu của dự án là tạo được một hệ thống CRM Retail có thể demo như một sản phẩm tối thiểu nhưng chạy thật:

- Người dùng đăng nhập bằng tài khoản seed.
- Admin quản lý người dùng, vai trò, quyền.
- Nhân sự quản lý khách hàng.
- Admin quản lý danh mục sản phẩm.
- Nhân sự tạo đơn hàng.
- Hệ thống áp khuyến mãi.
- Dashboard hiển thị số liệu thật.
- Database có thể dựng lại từ đầu bằng Flyway.
- Frontend build và typecheck pass.
- Backend có test tối thiểu cho nghiệp vụ chính.

Không gọi là MVP nếu chỉ có màn hình rỗng, số liệu hardcoded, hoặc phải sửa database thủ công mới demo được.

## 2. Phạm Vi Đúng

Chỉ phát triển hai thư mục:

- `crm_be/`: backend Spring Boot.
- `crm_fe/`: frontend React.

Không dùng `crm-retail-backend/` và `crm-retail-frontend/` làm chuẩn chính trong giai đoạn này. Hai thư mục đó gây nhiễu vì có cấu trúc và mức hoàn thiện khác.

## 3. Thứ Tự Làm Đúng

Không nên nhảy thẳng vào Order hoặc Dashboard khi nền còn lỗi. Thứ tự đúng:

1. Sửa lỗi nền tảng: Flyway, secrets, TypeScript.
2. Tạo test nền cho backend.
3. Hoàn thiện Product để đủ dữ liệu bán hàng.
4. Làm Promotion backend.
5. Làm Order backend.
6. Làm Dashboard backend.
7. Nối API frontend cho Promotion, Order, Dashboard.
8. Refactor các page quá lớn.
9. QA end-to-end.
10. Viết tài liệu chạy demo.

Nếu đảo thứ tự, rủi ro cao nhất là Order phải sửa lại vì Product chưa có giá/tồn kho, hoặc database không dựng được do migration sai.

## 4. Phase 0 - Sửa Nền Tảng Bắt Buộc

### 4.1 Sửa Flyway

Vấn đề hiện tại:

- Có hai migration cùng version `V9`.
- Product migration phụ thuộc `brands` và `units`, nhưng hai bảng này đang được tạo sau product.

Cách đạt chuẩn:

- `V9__create_categories_table.sql`
- `V10__create_units_table.sql`
- `V11__create_brands_table.sql`
- `V12__create_products_table.sql`

Sau khi sửa, tạo database mới và chạy backend. Nếu Flyway migrate sạch từ database trống thì đạt.

Lệnh kiểm tra:

```powershell
mvn test
```

Kỳ vọng:

- Không báo duplicate migration version.
- Không báo foreign key reference table not found.

### 4.2 Gỡ Secrets

Các secret không được nằm trong git:

- Gmail app password.
- JWT secret dùng thật.
- Cloudinary API key/secret.
- Mật khẩu database thật.

Cách làm:

- `application-dev.yml` dùng biến môi trường.
- `application-dev.example.yml` chứa placeholder.
- Secret đã lộ phải rotate, không chỉ xóa khỏi file.

Ví dụ cấu hình an toàn:

```yml
spring:
  mail:
    username: ${MAIL_USERNAME:}
    password: ${MAIL_PASSWORD:}

app:
  jwt:
    secret: ${JWT_SECRET:}

cloudinary:
  cloud_name: ${CLOUDINARY_CLOUD_NAME:}
  api_key: ${CLOUDINARY_API_KEY:}
  api_secret: ${CLOUDINARY_API_SECRET:}
```

### 4.3 Sửa TypeScript

Vấn đề hiện tại:

- `import.meta.env` chưa có type.
- `CustomerSearchRequest` thiếu `includeDeleted`.
- `npm run build` không chạy typecheck.

Cách làm:

- Tạo `crm_fe/src/vite-env.d.ts`.
- Thêm `includeDeleted?: boolean`.
- Đổi build script thành `tsc --noEmit && vite build`.

Lệnh kiểm tra:

```powershell
npm run lint
npm run build
```

Kỳ vọng:

- Không còn lỗi TypeScript.
- Build vẫn ra `dist/`.

## 5. Phase 1 - Test Backend Tối Thiểu

Không cần viết test quá nhiều ngay từ đầu. Nhưng phải có test cho nơi dễ vỡ:

- Auth.
- Customer.
- Product.
- Flyway clean migration.

Mục tiêu test:

- Bắt lỗi login sai password.
- Bắt lỗi tạo customer trùng phone/email.
- Bắt lỗi tạo product trùng code/barcode.
- Bắt lỗi product giá âm/tồn kho âm sau khi thêm field.

Cổng đạt:

```powershell
mvn test
```

Phải thấy có test source compile và test chạy thật. Nếu log chỉ ghi `No sources to compile`, chưa đạt.

## 6. Phase 2 - Hoàn Thiện Product Cho Bán Hàng

Product hiện chưa đủ cho retail MVP vì thiếu:

- Giá bán.
- Giá vốn.
- Tồn kho.

Backend cần thêm:

- `sellingPrice`
- `costPrice`
- `stockQuantity`

Rule bắt buộc:

- Giá bán không âm.
- Giá vốn không âm.
- Tồn kho không âm.
- SKU/code không trùng.
- Khi tạo order, order item phải snapshot giá tại thời điểm mua.

Frontend cần thêm:

- Input giá bán.
- Input giá vốn.
- Input tồn kho.
- Cột giá và tồn kho trong bảng product.

Mục tiêu sau phase này:

- Admin tạo được product có giá.
- Product active có thể chọn khi tạo order.

## 7. Phase 3 - Làm Promotion Backend

Promotion MVP chỉ cần hai loại:

- `PERCENT`: giảm theo phần trăm.
- `FIXED`: giảm số tiền cố định.

Field cần có:

- `code`
- `name`
- `discountType`
- `discountValue`
- `minOrderValue`
- `startAt`
- `endAt`
- `status`
- `description`

Rule:

- Code unique.
- Discount value > 0.
- Nếu percent thì discount value <= 100.
- Chỉ active và còn hạn mới dùng được.
- Subtotal phải >= min order value.
- Discount không được lớn hơn subtotal.

Endpoint cần có:

- `POST /api/v1/promotions`
- `PUT /api/v1/promotions/{id}`
- `GET /api/v1/promotions`
- `GET /api/v1/promotions/{id}`
- `PATCH /api/v1/promotions/{id}/status`
- `POST /api/v1/promotions/validate`

Mục tiêu sau phase này:

- Admin tạo promotion.
- Backend tính được discount amount từ subtotal.

## 8. Phase 4 - Làm Order Backend

Đây là lõi MVP.

Entity cần có:

- `Order`
- `OrderItem`
- `OrderStatusHistory`

Trạng thái tối thiểu:

- `DRAFT`
- `CONFIRMED`
- `PAID`
- `CANCELLED`

Rule tạo order:

- Phải có customer.
- Phải có ít nhất một item.
- Quantity > 0.
- Product phải active.
- Unit price lấy từ product tại thời điểm tạo.
- Backend tự tính subtotal.
- Backend validate promotion.
- Backend tự tính discount và total.

Không cho frontend gửi total rồi backend tin luôn. Frontend chỉ gửi customer, items, promotion. Backend là nguồn tính tiền cuối cùng.

Endpoint cần có:

- `POST /api/v1/orders`
- `GET /api/v1/orders`
- `GET /api/v1/orders/{id}`
- `PATCH /api/v1/orders/{id}/confirm`
- `PATCH /api/v1/orders/{id}/pay`
- `PATCH /api/v1/orders/{id}/cancel`
- `GET /api/v1/orders/{id}/histories`

Mục tiêu sau phase này:

- Tạo được order.
- Confirm được order.
- Pay được order.
- Cancel được order theo rule.
- Xem được lịch sử trạng thái.

## 9. Phase 5 - Làm Dashboard Backend

Dashboard không được hardcoded.

Chỉ số MVP:

- Tổng customers.
- Tổng product active.
- Tổng orders.
- Orders hôm nay.
- Doanh thu hôm nay.
- Doanh thu 7 ngày.
- Top products.

Rule quan trọng:

- Doanh thu chỉ tính order `PAID`.
- Timezone phải thống nhất.

Endpoint nên có:

- `GET /api/v1/dashboard/summary`
- `GET /api/v1/dashboard/revenue`
- `GET /api/v1/dashboard/top-products`

Mục tiêu sau phase này:

- Dashboard có số liệu thật.
- Khi tạo và pay order, dashboard thay đổi theo dữ liệu mới.

## 10. Phase 6 - Nối Frontend API

Tạo type và service riêng:

- `crm_fe/src/types/promotion.ts`
- `crm_fe/src/types/order.ts`
- `crm_fe/src/types/dashboard.ts`
- `crm_fe/src/services/promotionApi.ts`
- `crm_fe/src/services/orderApi.ts`
- `crm_fe/src/services/dashboardApi.ts`
- `crm_fe/src/hooks/usePromotion.ts`
- `crm_fe/src/hooks/useOrder.ts`
- `crm_fe/src/hooks/useDashboard.ts`

Nguyên tắc:

- Type frontend phải khớp DTO backend.
- Không lặp response unwrap ở mỗi hook.
- React Query key phải rõ theo module.
- Mutation xong phải invalidate đúng list/detail.

Mục tiêu sau phase này:

- Frontend có thể gọi thật API promotion, order, dashboard.
- Không còn service giả hoặc page rỗng trong phạm vi MVP.

## 11. Phase 7 - Làm Frontend Order

Màn Order cần đủ:

- Danh sách order.
- Tạo order.
- Chi tiết order.
- Chọn customer.
- Chọn product.
- Nhập quantity.
- Apply promotion.
- Xem subtotal, discount, total từ backend.
- Confirm, pay, cancel.
- Xem status history.

Không cần làm checkout phức tạp. MVP chỉ cần flow bán hàng nội bộ chạy được.

Các component nên tách:

- `OrderItemEditor.tsx`
- `OrderSummary.tsx`
- `OrderStatusBadge.tsx`

Nếu `OrderCreatePage.tsx` quá dài, tách state logic vào hook riêng.

## 12. Phase 8 - Làm Frontend Promotion

Màn Promotion cần đủ:

- Danh sách promotion.
- Tạo promotion.
- Sửa promotion.
- Active/inactive.
- Validate form theo type.
- Hiển thị thời gian bắt đầu/kết thúc.
- Hiển thị min order value.

Không cần rule builder phức tạp cho MVP.

## 13. Phase 9 - Làm Frontend Dashboard

Thay toàn bộ số hardcoded bằng API.

Màn Dashboard cần:

- KPI cards.
- Biểu đồ doanh thu 7 ngày.
- Bảng top products.
- Loading state.
- Error state.
- Empty state khi chưa có order.

Khi không có dữ liệu, không hiển thị số giả.

## 14. Phase 10 - Siết Security

Cần sửa các điểm:

- Khôi phục `@PreAuthorize` cho endpoint user permissions.
- Thêm permission guard cho media upload.
- Seed permission cho order, promotion, dashboard.
- Frontend ẩn button không có quyền.
- Backend vẫn kiểm tra quyền thật.

Không dựa vào việc frontend ẩn button để bảo mật.

## 15. Phase 11 - Refactor SOLID, DRY, KISS

Chỉ refactor sau khi luồng MVP chính chạy, trừ khi file quá khó sửa.

Backend:

- Tách `CustomerServiceImpl` nếu tiếp tục phình.
- Tách `DataInitializer` theo nhóm seed.
- Chuẩn hóa soft delete/restore.

Frontend:

- Tách các page lớn thành form/table/hook.
- Chuẩn hóa filter, pagination, modal khi lặp nhiều.
- Không tạo abstraction sớm nếu chỉ dùng một nơi.

Tiêu chí refactor:

- Behavior giữ nguyên.
- Test/build vẫn pass.
- File dễ đọc hơn.
- Không đổi scope nghiệp vụ.

## 16. Demo Script Bắt Buộc

Demo cuối phải chạy được theo thứ tự:

1. Start MySQL và Redis.
2. Start backend.
3. Start frontend.
4. Login bằng admin.
5. Tạo customer.
6. Tạo category.
7. Tạo unit.
8. Tạo brand.
9. Tạo product có giá và tồn kho.
10. Tạo promotion.
11. Tạo order với customer và product.
12. Apply promotion.
13. Confirm order.
14. Pay order.
15. Mở dashboard xem số liệu thay đổi.

Nếu bước nào phải sửa DB thủ công, MVP chưa đạt.

## 17. Cổng Kiểm Tra Trước Khi Gọi Là MVP

Backend:

```powershell
mvn test
```

Frontend:

```powershell
npm run lint
npm run build
npm audit --audit-level=moderate
```

Database:

- Xóa database local.
- Tạo database mới.
- Start backend.
- Flyway chạy toàn bộ migration không lỗi.

Manual QA:

- Admin flow pass.
- Staff flow pass.
- Order flow pass.
- Promotion flow pass.
- Dashboard số liệu thật.

## 18. Tiêu Chí Chấm Điểm MVP

MVP đạt 85%+ khi:

- Auth/IAM/User/Staff: 80%+
- Customer: 80%+
- Catalog/Product: 80%+
- Promotion: 75%+
- Order: 80%+
- Dashboard: 70%+
- Test/build/security gate: 70%+
- Demo end-to-end: pass

Không cần đạt production 100%. Nhưng phải chạy được thật, không hardcoded số liệu chính, không page rỗng trong luồng MVP.

## 19. Những Việc Không Nên Làm Trước MVP

- Không làm Store module trước Order.
- Không làm Analytics nâng cao trước Dashboard cơ bản.
- Không làm Settings trước khi MVP chạy.
- Không refactor toàn repo một lần.
- Không thêm UI library mới.
- Không viết rule engine promotion phức tạp.
- Không làm inventory transaction history trước khi order flow chạy.

## 20. Backlog Sau MVP

- Store module.
- Analytics nâng cao.
- Settings.
- Audit log tự động cho nghiệp vụ.
- Docker Compose.
- CI/CD.
- E2E tests.
- Mobile responsive QA.
- Role-specific navigation.
- Inventory transaction history.

## 21. Kết Luận

Đường ngắn nhất để đạt MVP không phải làm thêm nhiều màn hình, mà là hoàn thiện một luồng bán hàng thật:

`Login -> Customer -> Product -> Promotion -> Order -> Payment -> Dashboard`

Khi luồng này chạy được trên database sạch, có test tối thiểu, không còn secret trong repo, frontend typecheck pass, dự án mới đủ điều kiện gọi là MVP nội bộ.
