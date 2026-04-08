# **Kiến trúc Cơ sở dữ liệu Hệ thống Bán lẻ**

## **1. Mục đích tổng thể của hệ thống**

Hệ thống được thiết kế để phục vụ nền tảng quản lý bán lẻ đa chi nhánh. Mục tiêu chính là cung cấp một giải pháp toàn diện để quản lý:

* **Vận hành chuỗi:** Quản lý nhiều cửa hàng, nhân viên, và phân quyền RBAC.  
* **Hàng hóa & Kho hàng:** Quản lý danh mục sản phẩm tập trung, nhưng cho phép thiết lập giá bán và theo dõi tồn kho riêng biệt tại từng cửa hàng.  
* **Bán hàng & Khuyến mãi:** Xử lý đơn hàng, thanh toán nhanh chóng và tích hợp khuyến mãi linh hoạt, phức tạp (theo tập khách hàng, cửa hàng, ngành hàng).  
* **Quản lý khách hàng (CRM):** Theo dõi thông tin khách hàng và phân tập khách hàng.

---

## **2. Các nhóm chức năng chính (Domain) và vai trò của từng bảng**

Hệ thống được chia thành 7 domain chính. Sơ đồ ERD đã thể hiện chi tiết các trường dữ liệu (fields), dưới đây là tóm tắt mục đích nghiệp vụ của từng bảng:

### **2.1. IAM / STAFF (Định danh & Nhân sự)**

* **USERS**: Lưu thông tin tài khoản đăng nhập chung của toàn hệ thống.  
* **STAFF_PROFILES**: Hồ sơ nhân sự cụ thể, xác định nhân viên đó đang làm việc tại cửa hàng (store_id) nào.  
* **ROLES & PERMISSIONS**: Định nghĩa các nhóm quyền (Vai trò) và các Quyền hạn cụ thể (VD: Tạo đơn, Xóa sản phẩm).  
* **USER_ROLES & ROLE_PERMISSIONS**: Các bảng trung gian để map Quyền vào Vai trò, và map vai trò vào User.  
* **USER_PERMISSIONS**: Bảng đặc biệt dùng để "ghi đè" (cấp thêm hoặc tước bỏ) một quyền cụ thể cho một User mà không cần đổi vai trò của họ.  
* **AUTH_SESSIONS & REVOKED_ACCESS_TOKENS**: Quản lý phiên đăng nhập và danh sách các token đã bị thu hồi để đảm bảo bảo mật.  
* **AUDIT_LOGS**: Ghi log lịch sử thao tác của người dùng để truy vết (Ai đã làm gì, vào lúc nào).

### **2.2. Catalog**

* **CATEGORIES, BRANDS, UNITS**: Các danh mục phân loại chuẩn của hệ thống (Ngành hàng, Thương hiệu, Đơn vị tính).  
* **PRODUCTS**: Thông tin định danh cốt lõi của sản phẩm (Tên, SKU, Barcode).

### **2.3. Store operations**

* **STORES**: Thông tin các chi nhánh/cửa hàng trong chuỗi.  
* **STORE_PRODUCTS**: Xác định xem một sản phẩm có được phép bán/hiển thị tại một cửa hàng cụ thể hay không.  
* **STORE_PRODUCT_PRICES**: Bảng thiết lập giá bán. Cho phép một sản phẩm có mức giá bán khác nhau ở từng cửa hàng hoặc theo thời gian.

### **2.4. INVENTORY (Quản lý Kho bãi)**

* **INVENTORIES**: Bảng "tổng hợp" cho biết số lượng tồn kho hiện tại (Tồn thực tế, Tồn khả dụng, Số lượng hàng đang phục vụ) của một sản phẩm tại một cửa hàng.  
* **INVENTORY_TRANSACTIONS**: Sổ cái lưu vết mọi sự biến động kho (Nhập, Xuất, Hủy...). Đây là nguồn dữ liệu chuẩn xác nhất về lịch sử kho.  
* **STOCKTAKES & STOCKTAKE_ITEMS**: Lưu trữ các phiếu kiểm kê định kỳ và đối chiếu độ lệch giữa số lượng trên máy và thực tế.

### **2.5. CRM (Khách hàng)**

* **CUSTOMERS**: Thông tin cá nhân cơ bản của khách mua hàng.  
* **CUSTOMER_ADDRESSES**: Sổ địa chỉ của khách hàng (dùng cho giao hàng).  
* **CUSTOMER_SEGMENTS & CUSTOMER_SEGMENT_MEMBERS**: Dùng để gom nhóm khách hàng (VD: Khách VIP, Khách mới) phục vụ cho Khuyến mãi.

### **2.6. SALES (Bán hàng)**

* **ORDERS**: Thông tin tổng quan của một hóa đơn/đơn hàng (Tổng tiền, Cửa hàng bán, Nhân viên bán).  
* **ORDER_ITEMS**: Chi tiết các mặt hàng trong đơn và bảng này "chụp snapshot" tên và giá sản phẩm tại thời điểm bán để không bị ảnh hưởng nếu Master Data thay đổi sau này.  
* **PAYMENTS**: Ghi nhận các khoản thanh toán của khách cho đơn hàng (Tiền mặt, Thẻ, Chuyển khoản).

### **2.7. PROMOTION (Khuyến mãi)**

* **PROMOTION_CAMPAIGNS**: Thông tin chung về chương trình khuyến mãi (Tên, Thời gian chạy, Có được áp dụng kèm chương trình khuyến mãi khác không).  
* **PROMOTION_RULES**: Các điều kiện phải thỏa mãn để được KM (vd: áp dụng theo đơn hàng, áp dụng cho sản phẩm, áp dụng cho phân khúc khách hàng nào).  
* **PROMOTION_TARGETS**: Phạm vi áp dụng của KM (VD: Chỉ áp dụng cho cửa hàng A, hoặc chỉ áp dụng cho nhóm hàng Quần áo).  
* **PROMOTION_BENEFITS**: Quyền lợi mà khách nhận được (VD: Giảm 50k, Giảm 10%, Tặng sản phẩm X).  
* **PROMOTION_USAGES**: Ghi nhận lịch sử mỗi lần khách hàng sử dụng khuyến mãi.

### **2.8. MEDIA (Tài nguyên)**

* **MEDIA**: Nơi lưu trữ tập trung thông tin hình ảnh, video (URL, size, định dạng).  
* **PRODUCT_MEDIA**: Map hình ảnh vào sản phẩm và quy định thứ tự hiển thị (đâu là ảnh đại diện - thumbnail).

---

## **3. Luồng dữ liệu chính: Tạo sản phẩm → Bán hàng → Thanh toán**

Luồng đi của dữ liệu tuân theo quy trình vận hành thực tế của chuỗi bán lẻ:

1. **Tạo Master Data (Sản phẩm & Cửa hàng):**  
   * Tạo thông tin chung tại `PRODUCTS` (thuộc danh mục, thương hiệu nào).  
   * Phân bổ sản phẩm về cửa hàng cụ thể qua `STORE_PRODUCTS`.  
   * Thiết lập giá bán cho sản phẩm tại cửa hàng đó thông qua `STORE_PRODUCT_PRICES`.  
2. **Nhập Kho:**  
   * Ghi nhận luồng di chuyển hàng hóa vào `INVENTORY_TRANSACTIONS`.  
   * Hệ thống tự động tính toán lại và cập nhật số dư vào bảng `INVENTORIES` với `store_id` tương ứng.  
3. **Bán Hàng (Tạo Đơn & Tính Khuyến mãi):**  
   * Nhân viên (`STAFF_PROFILES`) chọn sản phẩm tạo `ORDERS` và thêm `ORDER_ITEMS` với `store_id` tương ứng.  
   * Hệ thống kiểm tra `PROMOTION_CAMPAIGNS` (quét qua `RULES` và `TARGETS`). Nếu thỏa mãn, áp dụng `BENEFITS` để tính ra `discount_amount` trên đơn hàng và ghi log vào `PROMOTION_USAGES`.  
4. **Thanh Toán & Hoàn tất:**  
   * Ghi nhận số tiền khách trả vào bảng `PAYMENTS`.   
   * Cập nhật trạng thái `ORDERS` thành hoàn tất.   
   * Đồng thời, tạo một `INVENTORY_TRANSACTIONS` (loại xuất bán) để trừ `tồn kho` trong `INVENTORIES`.

## ---

**4. Các lưu ý quan trọng:**

* **Giá của sản phẩm:** Bảng `STORE_PRODUCT_PRICES` chứa thông tin giá của sản phẩm theo từng thời điểm và theo từng cửa hàng.  
* **Snapshot Dữ liệu Đơn hàng:** Trong bảng `ORDER_ITEMS`, các trường như `product_name_snapshot`, `product_code_snapshot`, `unit_price` được lưu cứng tại thời điểm bán. Điều này giúp lịch sử đơn hàng không bị thay đổi và không bị sai lệch về doanh thu kể cả khi nhân viên đổi tên hay đổi giá sản phẩm trong tương lai.  
* **Kiến trúc Khuyến mãi linh hoạt:** Không lưu gộp khuyến mãi vào một bảng. Việc tách nhỏ thành `RULES` (Điều kiện), `TARGETS` (Phạm vi), và `BENEFITS` (Quà tặng/Giảm giá) cho phép hệ thống tạo ra vô số kịch bản linh hoạt (VD: Giảm 20% cho nhóm khách VIP mua Sản phẩm A tại Cửa hàng B với hóa đơn trên 500k).  
* **Tồn kho:** Bảng `INVENTORIES` chỉ là "bảng tổng hợp" (Snapshot). Nguồn sự thật nằm ở `INVENTORY_TRANSACTIONS`. Mọi thay đổi tồn kho bắt buộc phải sinh ra một dòng transaction.  
* **Bảo mật JWT chặt chẽ:** Sử dụng bảng `AUTH_SESSIONS` để quản lý phiên đăng nhập của người dùng. `REVOKED_ACCESS_TOKENS` chứa danh sách các access token đã bị thu hồi trước khi nó hết hạn (đảm bảo log out phiên đăng nhập an toàn).

##  

- Bổ sung:  
* Hiện tại trong DB đang set cứng thủ công mỗi customer vào mỗi customer segment -> cần bổ sung trường rule vào bảng CUSTOMER SEGEMENT để đưa các customer vào nhóm segment tương ứng.   
  vd: {  
    "condition_match": "AND",  
    "rules": [  
      {  
        "type": "TRANSACTIONAL",  
        "metric": "total_spent",  
        "operator": "GREATER_THAN_OR_EQUAL",  
        "value": 10000000,  
        "timeframe_days": 365  
      }  
    ]  
  }  
* Bổ sung trường tier_level (thứ tự cấp bậc) vào bảng CUSTOMER_SEGMENTS giúp hệ thống chọn mức segment cao nhất áp dụng đúng quyền lợi.  
* Bổ sung phần status (ACTIVE, INACTIVE) và expires_at ở bảng CUSTOMER_SEGMENT_MEMBERS để có thể chủ động vô hiệu hóa trước giờ hết hạn.    
* Bảng PAYMENTS, ORDERS thêm trường currency (đơn vị tiền)  
* Thêm bảng SUPPLIERS để quản lý thông tin nhà cung cấp  
  SUPPLIERS {  
      char36 id PK  
      varchar code                
      varchar name               
      varchar tax_code                    
      varchar contact_name        
      varchar phone               
      varchar email                       
      varchar address_line                
      varchar ward  
      varchar district  
      varchar province  
        
      varchar status                      
      int lead_time_days          
      timestamp created_at  
      char36 created_by  
      timestamp updated_at  
      char36 updated_by  
  }  
    
* Bổ sung thêm bảng PURCHASE_ORDERS  
  PURCHASE_ORDERS {  
      char36 id PK  
      varchar code                   
      char36 store_id FK              
      char36 supplier_id FK           
      varchar status                  
        
      decimal subtotal_amount        
      decimal discount_amount         
      decimal tax_amount              
      decimal total_amount           
        
      date order_date                
      date expected_delivery_date     
      timestamp received_at           
      varchar note                   
        
      timestamp created_at  
      char36 created_by  
      timestamp updated_at  
      char36 updated_by  
  }  
    
* Bổ sung thêm bảng PURCHASE_ORDER_ITEMS

  PURCHASE_ORDER_ITEMS {
      char36 id PK
      char36 purchase_order_id FK
      char36 product_id FK

      int requested_qty             
      int received_qty 

      decimal unit_cost                     
      decimal discount_amount       
      decimal tax_amount           
      decimal line_total           

      varchar product_name_snapshot 
      varchar product_code_snapshot 

  }

	