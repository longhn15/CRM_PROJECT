# Tài Liệu Tổng Quan Hệ Thống: CRM & Bán Lẻ (Retail Sales)

**Phiên bản:** 1.0  
**Lĩnh vực:** Vận hành Bán lẻ, CRM, Quản lý Đơn hàng  
**Trọng tâm:** Hoạt động Bán hàng & Vận hành tại Cửa hàng (Không bao gồm Nhập hàng & Luân chuyển kho)

---

## 1. Tổng Quan Dự Án

Hệ thống này đóng vai trò là "xương sống" giao dịch và vận hành cho các mô hình bán lẻ đa cửa hàng (chuỗi), tập trung nghiêm ngặt vào quy trình bán hàng (POS) và quản lý quan hệ khách hàng (CRM). Hệ thống giúp tập trung hóa danh mục sản phẩm, tính toán tự động các quy tắc khuyến mãi, theo dõi phân khúc khách hàng và xử lý đơn hàng với tính toàn vẹn dữ liệu cao. 

Được thiết kế cho môi trường thực tế – nơi các Client ở Frontend (Web/Mobile) có thể hoạt động trên môi trường mạng không đáng tin cậy – Backend của hệ thống đảm nhiệm toàn bộ việc áp đặt quy tắc nghiệp vụ, kiểm soát truy cập dựa trên vai trò (RBAC) một cách khắt khe và lưu vết (audit) mọi hành động quan trọng.

---

## 2. Mục Tiêu

### Mục Tiêu Nghiệp Vụ
* **Hiệu quả Vận hành:** Tối ưu quy trình thanh toán (checkout) bằng cách tính toán tự động các chương trình khuyến mãi và kiểm tra giá bán theo thời gian thực.
* **Tập trung hóa Dữ liệu:** Tạo ra một nguồn dữ liệu duy nhất (Single Source of Truth) cho hồ sơ khách hàng, lịch sử mua hàng và danh mục sản phẩm đang kinh doanh tại từng cửa hàng.
* **Theo dõi & Phân tích:** Cung cấp số liệu thời gian thực về hiệu suất cửa hàng, KPI nhân viên và mức độ tương tác của khách hàng.

### Mục Tiêu Kỹ Thuật
* **Kiến trúc Sạch (Clean Architecture):** Tách biệt logic nghiệp vụ cốt lõi khỏi hạ tầng kỹ thuật, cho phép mở rộng và viết test độc lập cho từng module.
* **Khả năng Mở rộng (Scalability):** Thiết kế theo hướng Modular Monolith, sẵn sàng mở rộng trong tương lai.
* **Khả năng Bảo trì:** Tuân thủ nghiêm ngặt các ranh giới module (Context Boundaries), chuẩn hóa cơ sở dữ liệu và quản lý phiên bản database bằng code (Migration).

---

## 3. Các Đối Tượng Sử Dụng (Actors)

* **Quản trị hệ thống (Back-Office Admin):** Có toàn quyền truy cập để thiết lập cấu hình chung, quản lý IAM (User, Role, Permission), Master Data và cấu hình các chiến dịch khuyến mãi toàn hệ thống.
* **Quản lý / Nhân viên Cửa hàng (POS Staff):** Quyền truy cập bị giới hạn chặt chẽ theo cửa hàng được phân công. Chỉ có thể tạo đơn hàng, áp dụng khuyến mãi và xem dữ liệu khách hàng thuộc phạm vi cửa hàng của mình.
* **Hệ thống Nội bộ (Internal System/Cronjobs):** Các tiến trình chạy ngầm xử lý tự động (VD: Hết hạn chiến dịch khuyến mãi, dọn dẹp log token đã thu hồi, cập nhật hạng thành viên của khách hàng).
* **Hệ thống Bên ngoài (Tương lai):** Cổng thanh toán, dịch vụ gửi SMS/Email, và các hệ thống ERP đồng bộ dữ liệu doanh thu.

---

## 4. Các Tính Năng Cốt Lõi (MVP)

* **Phân quyền & Định danh (IAM):** 
  * Kiểm soát truy cập ở cấp độ API dựa trên Role và các Permission được cấp riêng biệt (override) cho từng User.
  * Quản lý vòng đời Token với khả năng phát hiện bất thường (VD: phát hiện sử dụng lại Refresh Token đã bị thu hồi).
* **Khách hàng (CRM):** 
  * Quản lý hồ sơ và sổ địa chỉ khách hàng.
  * Phân khúc khách hàng động (Segmentation) dựa trên quy tắc và hạng thẻ (Tier level).
* **Danh mục Sản phẩm (Catalog):** 
  * Phân loại đa cấp (Danh mục, Thương hiệu, Đơn vị tính).
  * Kiểm soát việc hiển thị sản phẩm và giá bán (theo khoảng thời gian) linh hoạt cho từng cửa hàng.
* **Đơn hàng & Thanh toán (Order):** 
  * Quản lý trạng thái vòng đời đơn hàng (DRAFT → CONFIRMED → PAID → COMPLETED/CANCELLED).
  * Chụp nhanh dữ liệu (Snapshot) tại thời điểm bán: Lưu cứng giá bán, tên sản phẩm và các mã cấu hình để bảo toàn chứng từ.
* **Hệ thống Khuyến mãi (Promotion Engine):** 
  * Áp dụng chiến dịch linh hoạt theo nhiều mục tiêu (Cửa hàng, Danh mục, Sản phẩm) và theo Phân khúc khách hàng.
  * Đánh giá tính năng cộng dồn (Stackability) và tự động tính toán lợi ích (Giảm % / Trừ tiền trực tiếp / Tặng quà).
* **Bảng điều khiển (Dashboard):** 
  * Tổng hợp doanh thu, top sản phẩm bán chạy và hiệu suất nhân viên theo thời gian thực.

---

## 5. Cấu Trúc Các Module Cốt Lõi

Backend (Spring Boot) được chia thành các module có tính gắn kết cao và kết nối lỏng lẻo:

* **`auth-module`:** 
  * **Trách nhiệm:** Quản lý phiên đăng nhập và bảo mật.
  * **Logic chính:** Xác thực thông tin, cấp phát JWT Access/Refresh Token, xử lý xoay vòng token, và duy trì cơ chế thu hồi token có trạng thái (bảng `REVOKED_ACCESS_TOKENS`).
* **`iam-module`:** 
  * **Trách nhiệm:** Ủy quyền và cơ cấu tổ chức nhân sự.
  * **Logic chính:** Đánh giá quyền truy cập động trên từng request (qua `@PreAuthorize`), quản lý việc điều chuyển nhân sự giữa các cửa hàng, và ghi log hệ thống (`AUDIT_LOGS`).
* **`customer-module`:** 
  * **Trách nhiệm:** Vùng nghiệp vụ CRM.
  * **Logic chính:** Quản lý tệp khách hàng, chạy thuật toán phân khúc và truy xuất lịch sử mua sắm của khách.
* **`catalog-module`:**
  * **Trách nhiệm:** Quản lý Master Data phục vụ bán hàng, bao gồm thông tin sản phẩm, cấu trúc phân loại (Danh mục, Thương hiệu, Đơn vị), cấu hình bán theo từng Cửa hàng và giá bán theo thời gian.
  * **Logic chính:**
    * Phân giải sản phẩm có được phép bán tại một Cửa hàng (`STORE_PRODUCTS`).
    * Phân giải giá bán đang có hiệu lực tại thời điểm cụ thể (`STORE_PRODUCT_PRICES`).
    * Duy trì hệ thống phân loại sản phẩm đa cấp (`CATEGORIES`, `BRANDS`, `UNITS`).
    * Quản lý và liên kết tài nguyên media (ảnh/video) với sản phẩm (`MEDIA`, `PRODUCT_MEDIA`).
* **`sales-module` (Đơn hàng):** 
  * **Trách nhiệm:** Vận hành cỗ máy trạng thái (State machine) của Đơn hàng.
  * **Logic chính:** Đảm bảo tính toàn vẹn (ACID) khi checkout, tính toán tổng phụ/thuế, tích hợp với module Khuyến mãi để ra giá cuối, và đóng băng (immutable) line-items ngay khi chốt đơn.
* **`promotion-module`:** 
  * **Trách nhiệm:** Đánh giá và áp dụng các chiến dịch giảm giá.
  * **Logic chính:** Kiểm tra điều kiện thỏa mãn dựa trên giỏ hàng, phân khúc khách, và cửa hàng. Ngăn chặn việc vượt ngân sách khuyến mãi thông qua việc track số lượng đã sử dụng (`PROMOTION_USAGES`).
* **`store-module`:**
  * **Trách nhiệm:** Quản lý thông tin và trạng thái hoạt động của Cửa hàng, làm nền tảng cho việc phân quyền và vận hành bán hàng theo từng chi nhánh.
  * **Logic chính:**
    * Quản lý thông tin cửa hàng và trạng thái hoạt động (`STORES`).
    * Xác định cửa hàng có đang mở cửa tại một thời điểm cụ thể dựa trên lịch hoạt động định kỳ và ngày lễ (`STORE_OPERATING_HOURS`, `STORE_SPECIAL_HOURS`).
    * Quản lý việc phân công nhân sự vào làm việc tại từng cửa hàng (`STAFF_STORE_ASSIGNMENTS`).
* **`inventory-module`:** 
  * **Trách nhiệm:** Quản lý tồn kho thực tế tại từng cửa hàng và toàn bộ biến động số lượng sản phẩm theo thời gian.
  * **Logic chính:** Theo dõi tồn kho theo `store_id + product_id`, ghi nhận mọi biến động kho dưới dạng transaction bất biến (`inventories`, `inventory_transactions`). Hỗ trợ đối soát thực tế qua kiểm kê (`stocktakes`, `stocktake_items`). Quản lý các thao tác tồn kho (Reserve, Commit, Release) và đảm bảo ràng buộc: `available_qty = on_hand_qty - reserved_qty` (không cho phép tồn kho âm).

* **`purchasing-module`:** 
  * **Trách nhiệm:** Quản lý quy trình nhập hàng từ nhà cung cấp vào hệ thống.
  * **Logic chính:** Quản lý nhà cung cấp (`suppliers`) và vòng đời đơn nhập hàng (`purchase_orders`, `purchase_order_items`) theo luồng: `DRAFT → ORDERED → RECEIVED → CANCELLED`. Khi nhận hàng, hệ thống tạo giao dịch `PURCHASE_IN` và đẩy dữ liệu sang `cost-module` để tính giá vốn. Đảm bảo không nhận vượt số lượng đặt và không chỉnh sửa đơn sau khi đã `RECEIVED`.

* **`cost-module`:** 
  * **Trách nhiệm:** Tính toán giá vốn hàng bán (COGS) và quản lý các lớp chi phí tồn kho.
  * **Logic chính:** Quản lý chi phí theo mô hình FIFO (`inventory_cost_layers`), mỗi lần nhập sinh ra một layer mới. Khi bán hàng, trừ dần chi phí từ các layer cũ nhất và ghi nhận mapping (`inventory_issues`). Hỗ trợ tính giá vốn theo đơn hàng, truy vết nguồn gốc chi phí, đảm bảo không âm `remaining_qty` và không vượt tổng lượng nhập.

* **`transfer-module`:** 
  * **Trách nhiệm:** Quản lý luân chuyển hàng hóa giữa các cửa hàng trong hệ thống.
  * **Logic chính:** Quản lý phiếu chuyển kho (`stock_transfers`, `stock_transfer_items`) theo luồng: `DRAFT → SHIPPING → RECEIVED → CANCELLED`. Khi luân chuyển, tự động sinh giao dịch `TRANSFER_OUT` ở kho nguồn và `TRANSFER_IN` ở kho đích. Đảm bảo đồng bộ tồn kho, không cho phép chuyển cùng cửa hàng và ràng buộc `received_qty <= sent_qty`.

---

## 6. Nền Tảng & Kiến Trúc Thiết Kế
 
### 6.1. Kiến trúc Frontend
* **Công nghệ:** Xây dựng bằng **React + TypeScript (Vite)**.
* **Tổ chức code:** Theo mô hình **Feature-based**.
* **Trách nhiệm:** * Quản lý luồng UI (Giao diện người dùng).
    * Tuân thủ nguyên tắc: **"Không tin tưởng Client"** → Toàn bộ validation và tính toán giá phải do Backend quyết định.
 
---
 
### 6.2. Kiến trúc Backend
* **Công nghệ:** Xây dựng bằng **Java Spring Boot** theo hướng **Modular Clean Architecture**.
* **Thành phần chính:**
    * **Controllers:** Nhận/trả HTTP request, mapping DTO.
    * **Services:** Xử lý logic nghiệp vụ và điều phối giữa các module.
    * **Repositories:** Truy xuất dữ liệu (Spring Data JPA).
 
---
 
### 6.3. Exception Handling (Xử lý ngoại lệ)
* **Cơ chế:** Sử dụng `@ControllerAdvice` và `@ExceptionHandler` để xử lý lỗi tập trung.
* **Phạm vi:** Đánh chặn toàn bộ exception từ Controller → Service → Repository.
* **Chuẩn hóa response lỗi:** Trả về cấu trúc thống nhất với các field:
    * `timestamp`, `status`, `error`, `code`, `message`, `path`, `details`.
* **Phân loại exception rõ ràng:**
    * **Business Exception**: Lỗi vi phạm quy tắc nghiệp vụ.
    * **Validation Exception**: Lỗi xác thực dữ liệu đầu vào.
    * **System Exception**: Lỗi hệ thống phát sinh.
 
### 6.4. Luồng Bảo mật
 
Hệ thống sử dụng cơ chế xác thực kết hợp giữa **JWT Stateless** và **Refresh Token Stateful** nhằm tối ưu hiệu năng và tăng cường bảo mật.
 
#### Access Token (JWT - Stateless)
* **Lưu trữ:** Không lưu trữ trong Database.
* **Sử dụng:** Được sử dụng để xác thực cho mỗi request API.
* **Cơ chế:** Backend chỉ cần verify chữ ký (signature) → mang lại hiệu năng xác thực cực cao.
 
#### Refresh Token (Stateful)
* **Lưu trữ:** Được lưu trữ trong Database.
* **Sử dụng:** Dùng để cấp lại Access Token khi hết hạn mà không cần người dùng đăng nhập lại.
* **Cơ chế Token Family:**
    * Theo dõi session cụ thể theo từng thiết bị.
    * Phát hiện các hành vi token bị đánh cắp (Token Reuse Detection).
    * Thu hồi (revoke) toàn bộ session liên quan ngay lập tức khi phát hiện rủi ro.
 
#### Mục tiêu thiết kế
* **Tối ưu hiệu năng:** Đảm bảo các truy vấn API thông thường diễn ra nhanh chóng nhờ JWT stateless.
* **Kiểm soát chặt chẽ:** Duy trì khả năng quản lý phiên làm việc và bảo mật chủ động nhờ cơ chế Refresh Token stateful.

---

## 7. Tổng Quan Về Dữ Liệu

* **Các Thực thể Chính:** `ORDERS`, `ORDER_ITEMS`, `PRODUCTS`, `CUSTOMERS`, `PROMOTION_CAMPAIGNS`, `USERS`.
* **Chiến lược Snapshot (Chụp nhanh dữ liệu):** Tính minh bạch tài chính là số 1. Bảng `ORDER_ITEMS` sẽ lưu lại bản sao của tên sản phẩm, mã vạch và giá tiền ngay tại thời điểm thanh toán. Việc sửa đổi bản ghi `PRODUCT` gốc trong tương lai tuyệt đối **không** làm thay đổi dữ liệu hóa đơn lịch sử.
* **Tính Toàn vẹn & Xóa Dữ liệu:** Hệ thống áp dụng quy tắc **Soft Delete** (Xóa mềm - đổi `status` thành `INACTIVE`, `DELETED`, `DISCONTINUED`) đối với các Master Data có phát sinh giao dịch (Sản phẩm, Khách hàng). Hard delete (xóa hẳn khỏi DB) chỉ áp dụng cho các bảng trung gian hoặc dữ liệu rác không cần lưu vết.
* **Phân vùng Dữ liệu (Scope):** Cấu trúc IAM cho phép phân biệt logic theo phạm vi (`OWN`, `STORE`, `ALL`). Mọi câu Query sẽ tự động kẹp thêm điều kiện `store_id` dựa trên quyền hạn mà User đang gọi API sở hữu.

---

## 8. Ranh Giới Hệ Thống

### Trong Phạm Vi (In-Scope)
* Xử lý giao dịch POS và quy trình vòng đời đơn hàng.
* Tính toán giá động và áp dụng các rule khuyến mãi phức tạp.
* Phân phối cấu hình dữ liệu từ Tổng công ty xuống Cửa hàng.
* Quản lý hồ sơ CRM, lịch sử và phân khúc khách hàng.
* Bảo mật API, quản lý Token và Phân quyền RBAC sâu.

### Ngoài Phạm Vi (Out-of-Scope)
* **Xử lý Giao dịch Thực:** Các cổng thanh toán (VNPAY, Momo) mới chỉ được thiết kế sẵn các Interface chờ (Stubbed), chưa tích hợp thực tế.
* **Vận chuyển:** Giao hàng và tracking Last-mile.

---

## 9. Định Hướng Tích Hợp External (Sẵn Sàng Cho Tương Lai)

Backend ứng dụng mẫu thiết kế **Adapter Pattern / Lớp chống tham nhũng (Anti-Corruption Layer - ACL)** cho mọi giao tiếp ra bên ngoài nhằm bảo vệ Core Domain:

* **Cổng Thanh toán (Payment Gateways):** Đã dựng sẵn interface `PaymentProcessor` bên trong `sales-module`. Các Webhook từ bên thứ 3 bắn về sẽ đi qua lớp Adapter để map dữ liệu thành các Payload chuẩn cho lệnh chuyển trạng thái `PAYMENTS` nội bộ.
* **Dịch vụ Thông báo (Email/SMS):** Áp dụng kiến trúc hướng sự kiện (Event-driven). Hệ thống sẽ phát ra Domain Event (Ví dụ: `OrderConfirmedEvent`), sau đó một adapter độc lập sẽ "bắt" event này để format nội dung và gọi API của bên thứ 3 (như Zalo ZNS, SendGrid).
* **Đồng bộ với hệ thống ERP:** Việc đẩy dữ liệu doanh thu cuối ngày sang ERP sẽ được xử lý qua Message Queue (Kafka/RabbitMQ) theo luồng bất đồng bộ, đảm bảo CRM không bị gián đoạn (timeout/chết chùm) nếu ERP đang bảo trì.

---

## 10. Yêu Cầu Phi Chức Năng (Non-Functional Requirements)

### Hiệu Năng (Performance)
* Các API cốt lõi phải trả kết quả trong vòng **< 200ms** (ở percentile 95).
* Các endpoint trả về danh sách lớn sử dụng **phân trang theo page (LIMIT/OFFSET)** kết hợp kỹ thuật tối ưu:
    * Áp dụng **ID-first pagination (Deferred Join)**: Giảm chi phí đọc dữ liệu lớn và tận dụng index hiệu quả hơn
### Khả năng Mở rộng (Scalability)
* Backend chạy stateless (không giữ session memory) cho phép mở rộng ngang (thêm node) dễ dàng qua Load Balancer. Trong tương lai sẽ áp dụng Database Read-replicas để chạy các tác vụ xuất báo cáo Dashboard nặng mà không ảnh hưởng tới DB Write của POS.

### Bảo mật (Security)
* **Vòng đời JWT:** Access Token có vòng đời rất ngắn (15-30 phút). Refresh Token sẽ được cấp mới (rotate) sau mỗi lần sử dụng để vô hiệu hóa ngay lập tức nếu bị lộ (Replay attacks).
* **RBAC & Lỗ hổng:** Cơ chế chặn phân quyền chặn đứng các lỗi IDOR (truy cập chéo ID) nếu người dùng cố tình gọi dữ liệu của một Cửa hàng mà họ không có quyền.
* **Dữ liệu Cá nhân (PII):** Các thông tin nhạy cảm của khách (Số điện thoại, Email) sẽ được kiểm soát chặt chẽ, và làm mờ (Masking) trên các file log của hệ thống.

### Độ Tin Cậy (Reliability)
* Hành động "Chốt Đơn" yêu cầu khắt khe về **Database Transactions (ACID)**. Nếu bước cấn trừ quỹ khuyến mãi thất bại, toàn bộ quá trình xác nhận đơn phải Rollback lại trạng thái cũ.
* Áp dụng **Optimistic Locking** (qua cơ chế `@Version`) để ngăn tình trạng ghi đè dữ liệu (VD: 2 Quản trị viên cùng sửa một chương trình Khuyến mãi tại cùng một giây).

### Khả năng Giám sát (Observability)
* Sẵn sàng kết nối Log tập trung (ELK Stack / Datadog).
* **Lưu Vết (Auditability):** Mọi sự thay đổi (Tạo/Sửa/Xóa/Đổi trạng thái) trên Đơn hàng, Phân quyền, hoặc Khuyến mãi đều sinh ra các log dạng JSON lưu vào `AUDIT_LOGS`, ghi rõ Ai (Actor) đã làm Gì (Action) lên Đâu (Target).

### Khả năng Bảo trì (Maintainability)
* Toàn bộ cấu trúc Database được code hóa và migrate qua **Flyway**.
* Codebase tuân thủ quy tắc một chiều: Tầng Controller tuyệt đối không gọi qua mặt Service để nói chuyện thẳng với Repository; Lớp Domain hạn chế tối đa việc phụ thuộc vào thư viện bên ngoài (framework/library) để đảm bảo Core Business tồn tại lâu dài.