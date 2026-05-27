# MVP Demo Script

Mục tiêu của script này là chạy luồng demo end-to-end trên môi trường local sạch mà không phải sửa database thủ công.

## 1. Chuẩn Bị

- Chạy MySQL và Redis local.
- Khởi động backend `crm_be`.
- Khởi động frontend `crm_fe`.
- Đăng nhập bằng tài khoản seed `admin / 123456` hoặc `hoangngoclong / 123456`.

## 2. Luồng Demo

### Bước 1: Đăng nhập

- Mở trang login.
- Đăng nhập bằng tài khoản seed.
- Xác nhận vào được dashboard sau khi login thành công.

### Bước 2: Tạo customer

- Vào màn quản lý customer.
- Tạo một customer mới với tên, email và số điện thoại hợp lệ.
- Xác nhận customer xuất hiện trong danh sách.

### Bước 3: Tạo category, brand, unit, product

- Tạo category mới.
- Tạo brand mới.
- Tạo unit mới.
- Tạo product mới gắn vào category, brand và unit vừa tạo.
- Xác nhận product hiển thị trong danh sách.

### Bước 4: Tạo promotion

- Tạo promotion kiểu `FIXED` hoặc `PERCENT`.
- Xác nhận promotion active và hợp lệ theo thời gian.

### Bước 5: Tạo order

- Vào màn tạo order.
- Chọn customer.
- Thêm ít nhất một product item.
- Kiểm tra backend tự tính subtotal, discount và total.

### Bước 6: Confirm order

- Chuyển order từ `DRAFT` sang `CONFIRMED`.
- Xác nhận lịch sử trạng thái được ghi lại.

### Bước 7: Pay order

- Chuyển order sang `PAID`.
- Xác nhận total và trạng thái hiển thị đúng.

### Bước 8: Xem dashboard

- Mở dashboard.
- Xác nhận các KPI phản ánh dữ liệu thật: customer, product active, order, doanh thu hôm nay, số order hôm nay.

## 3. Kết Quả Mong Đợi

- Không có lỗi permission khi thao tác với tài khoản seed.
- Không cần sửa database thủ công trong quá trình demo.
- Dữ liệu tạo ra trong demo được dùng lại cho phần kiểm tra dashboard.

## 4. Defect Cần Ghi Lại

- Sai permission hoặc route bị chặn.
- Validation không đồng bộ giữa frontend và backend.
- Tính tổng order sai.
- Dashboard không phản ánh dữ liệu vừa tạo.
