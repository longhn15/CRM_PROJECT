package com.crm.retail.common.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ErrorCode {

    // Common
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "COMMON_500", "Lỗi hệ thống nội bộ"),
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "COMMON_400", "Dữ liệu không hợp lệ"),
    RESOURCE_NOT_FOUND(HttpStatus.NOT_FOUND, "COMMON_404", "Không tìm thấy tài nguyên"),
    TOO_MANY_REQUESTS(HttpStatus.TOO_MANY_REQUESTS, "COMMON_429", "Quá nhiều yêu cầu, vui lòng thử lại sau"),

    // Auth — general
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "AUTH_001", "Yêu cầu xác thực tài khoản"),
    FORBIDDEN(HttpStatus.FORBIDDEN, "AUTH_002", "Bạn không có quyền truy cập"),

    // Auth — login specific
    INVALID_CREDENTIALS(HttpStatus.UNAUTHORIZED, "AUTH_003", "Tên đăng nhập hoặc mật khẩu không đúng"),
    ACCOUNT_DISABLED(HttpStatus.FORBIDDEN, "AUTH_004", "Tài khoản đã bị vô hiệu hóa"),
    EMAIL_NOT_VERIFIED(HttpStatus.FORBIDDEN, "AUTH_005", "Tài khoản chưa được xác thực"),
    ACCOUNT_DELETED(HttpStatus.FORBIDDEN, "AUTH_006", "Tài khoản đã bị xóa"),
    ACCOUNT_LOCKED(HttpStatus.LOCKED, "AUTH_007", "Tài khoản đang bị khóa"),

    INVALID_TOKEN(HttpStatus.UNAUTHORIZED, "AUTH_008", "Token không hợp lệ hoặc đã hết hạn"),
    TOKEN_REUSE_DETECTED(HttpStatus.FORBIDDEN, "AUTH_009",
            "Cảnh báo: Token đã được sử dụng trước đó. Tất cả phiên làm việc đã bị hủy vì lý do bảo mật."),
    SESSION_EXPIRED(HttpStatus.UNAUTHORIZED, "AUTH_010", "Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại."),
    SESSION_REVOKED(HttpStatus.UNAUTHORIZED, "AUTH_011", "Phiên làm việc đã bị thu hồi."),
    TOKEN_VERSION_MISMATCH(HttpStatus.UNAUTHORIZED, "AUTH_012",
            "Token đã lỗi thời do thay đổi bảo mật. Vui lòng đăng nhập lại."),
    USER_NOT_ACTIVE(HttpStatus.FORBIDDEN, "AUTH_013", "Tài khoản không ở trạng thái hoạt động."),
    MISSING_FLOW_ID(HttpStatus.BAD_REQUEST, "AUTH_020", "Thiếu Flow ID trên yêu cầu."),
    OTP_EXPIRED(HttpStatus.BAD_REQUEST, "AUTH_021", "Mã OTP đã hết hạn hoặc phiên làm việc không tồn tại."),
    INVALID_OTP(HttpStatus.BAD_REQUEST, "AUTH_022", "Mã OTP không chính xác."),
    RESET_SESSION_EXPIRED(HttpStatus.UNAUTHORIZED, "AUTH_023", "Phiên đổi mật khẩu đã hết hạn, vui lòng thực hiện lại từ đầu."),
    OTP_NOT_VERIFIED(HttpStatus.FORBIDDEN, "AUTH_024", "Bạn chưa xác thực mã OTP."),
    SETUP_TOKEN_INVALID(HttpStatus.NOT_FOUND, "AUTH_025", "Token thiết lập mật khẩu không tồn tại hoặc đã hết hạn"),

    // User
    USER_NOT_FOUND(HttpStatus.NOT_FOUND, "USER_001", "Không tìm thấy người dùng"),
    USER_EMAIL_DUPLICATED(HttpStatus.CONFLICT, "USER_002", "Email đã tồn tại trên hệ thống"),
    USER_NAME_DUPLICATED(HttpStatus.CONFLICT, "USER_003", "Tên đăng nhập đã tồn tại trong hệ thống"),
    PASSWORD_NOT_MATCH(HttpStatus.BAD_REQUEST, "USER_004", "Mật khẩu xác nhận không khớp"),
    ACCOUNT_PENDING_APPROVAL(HttpStatus.CONFLICT, "USER_005",
            "Tài khoản đang chờ quản trị viên phê duyệt. Vui lòng không đăng ký lại."),
    USER_ALREADY_ACTIVE(HttpStatus.BAD_REQUEST, "USER_006", "Tài khoản này đã được kích hoạt hoặc không ở trạng thái chờ duyệt."),
    EMPLOYEE_CODE_DUPLICATED(HttpStatus.CONFLICT, "USER_007", "Mã nhân viên đã tồn tại trong hệ thống"),
    USER_ALREADY_VERIFIED(HttpStatus.BAD_REQUEST, "USER_008", "Tài khoản đã được thiết lập mật khẩu trước đó"),
    PHONE_DUPLICATED(HttpStatus.CONFLICT, "USER_009", "Số điện thoại đã tồn tại trên hệ thống"),
    USER_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "USER_010", "Người dùng đã bị xóa"),
    USER_NOT_DELETED(HttpStatus.BAD_REQUEST, "USER_011", "Người dùng chưa bị xóa, không thể khôi phục"),

    // IAM - Role
    ROLE_CODE_DUPLICATED(HttpStatus.CONFLICT, "IAM_ROLE_001", "Mã Role đã tồn tại trong hệ thống"),
    ROLE_NOT_FOUND(HttpStatus.NOT_FOUND, "IAM_ROLE_002", "Không tìm thấy Role"),
    ROLE_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "IAM_ROLE_003", "Role đã bị xóa"),
    ROLE_NOT_DELETED(HttpStatus.BAD_REQUEST, "IAM_ROLE_004", "Role chưa bị xóa, không thể khôi phục"),
    ROLE_HAS_USERS(HttpStatus.BAD_REQUEST, "IAM_ROLE_005", "Role vẫn còn người dùng đang hoạt động, không thể xóa"),

    // IAM - Module
    MODULE_CODE_DUPLICATED(HttpStatus.CONFLICT, "IAM_MODULE_001", "Mã Module đã tồn tại trong hệ thống"),
    MODULE_NOT_FOUND(HttpStatus.NOT_FOUND, "IAM_MODULE_002", "Không tìm thấy Module"),
    MODULE_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "IAM_MODULE_003", "Module đã bị xóa"),
    MODULE_NOT_DELETED(HttpStatus.BAD_REQUEST, "IAM_MODULE_004", "Module chưa bị xóa, không thể khôi phục"),
    MODULE_HAS_RESOURCE(HttpStatus.BAD_REQUEST, "IAM_MODULE_005", "Module vẫn còn Resource đang hoạt động, không thể xóa"),

    // IAM - Resource
    RESOURCE_CODE_DUPLICATED(HttpStatus.CONFLICT, "IAM_RESOURCE_001", "Mã Resource đã tồn tại trong hệ thống"),
    RESOURCE_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "IAM_RESOURCE_002", "Resource đã bị xóa"),
    RESOURCE_NOT_DELETED(HttpStatus.BAD_REQUEST, "IAM_RESOURCE_003", "Resource chưa bị xóa, không thể khôi phục"),
    RESOURCE_HAS_PERMISSION(HttpStatus.BAD_REQUEST, "IAM_RESOURCE_004", "Resource vẫn còn Permission đang hoạt động, không thể xóa"),

    // IAM - Action
    ACTION_CODE_DUPLICATED(HttpStatus.CONFLICT, "IAM_ACTION_001", "Mã Action đã tồn tại trong hệ thống"),
    ACTION_NOT_FOUND(HttpStatus.NOT_FOUND, "IAM_ACTION_002", "Không tìm thấy Action"),
    ACTION_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "IAM_ACTION_003", "Action đã bị xóa"),
    ACTION_NOT_DELETED(HttpStatus.BAD_REQUEST, "IAM_ACTION_004", "Action chưa bị xóa, không thể khôi phục"),
    ACTION_HAS_PERMISSION(HttpStatus.BAD_REQUEST, "IAM_ACTION_005", "Action vẫn còn Permission đang hoạt động, không thể xóa"),

    // IAM - Permission
    PERMISSION_CODE_DUPLICATED(HttpStatus.CONFLICT, "IAM_PERMISSION_001", "Mã Permission đã tồn tại trong hệ thống"),
    PERMISSION_NOT_FOUND(HttpStatus.NOT_FOUND, "IAM_PERMISSION_002", "Không tìm thấy Permission"),
    PERMISSION_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "IAM_PERMISSION_003", "Permission đã bị xóa"),
    PERMISSION_NOT_DELETED(HttpStatus.BAD_REQUEST, "IAM_PERMISSION_004", "Permission chưa bị xóa, không thể khôi phục"),

    // User - Department
    DEPARTMENT_NOT_FOUND(HttpStatus.NOT_FOUND, "USER_DEPT_001", "Không tìm thấy phòng ban"),
    DEPARTMENT_CODE_DUPLICATED(HttpStatus.CONFLICT, "USER_DEPT_002", "Mã phòng ban đã tồn tại"),
    DEPARTMENT_HAS_STAFF(HttpStatus.BAD_REQUEST, "USER_DEPT_003", "Phòng ban vẫn còn nhân viên đang hoạt động, không thể xóa"),
    DEPARTMENT_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "USER_DEPT_004", "Phòng ban đã bị xóa"),
    DEPARTMENT_NOT_DELETED(HttpStatus.BAD_REQUEST, "USER_DEPT_005", "Phòng ban chưa bị xóa, không thể khôi phục"),

    // Catalog - Category
    CATEGORY_CODE_DUPLICATED(HttpStatus.CONFLICT, "CATALOG_CAT_001", "Mã danh mục đã tồn tại trong hệ thống"),
    CATEGORY_NOT_FOUND(HttpStatus.NOT_FOUND, "CATALOG_CAT_002", "Không tìm thấy danh mục"),
    CATEGORY_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "CATALOG_CAT_003", "Danh mục đã bị xóa"),
    CATEGORY_NOT_DELETED(HttpStatus.BAD_REQUEST, "CATALOG_CAT_004", "Danh mục chưa bị xóa, không thể khôi phục"),
    CATEGORY_HAS_CHILDREN(HttpStatus.BAD_REQUEST, "CATALOG_CAT_005", "Danh mục vẫn còn danh mục con, không thể xóa"),
    CATEGORY_HAS_PRODUCTS(HttpStatus.BAD_REQUEST, "CATALOG_CAT_006", "Danh mục vẫn còn sản phẩm, không thể xóa"),

    // Catalog - Unit
    UNIT_CODE_DUPLICATED(HttpStatus.CONFLICT, "CATALOG_UNIT_001", "Mã đơn vị tính đã tồn tại trong hệ thống"),
    UNIT_NOT_FOUND(HttpStatus.NOT_FOUND, "CATALOG_UNIT_002", "Không tìm thấy đơn vị tính"),
    UNIT_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "CATALOG_UNIT_003", "Đơn vị tính đã bị xóa"),
    UNIT_NOT_DELETED(HttpStatus.BAD_REQUEST, "CATALOG_UNIT_004", "Đơn vị tính chưa bị xóa, không thể khôi phục"),
    UNIT_HAS_PRODUCTS(HttpStatus.BAD_REQUEST, "CATALOG_UNIT_005", "Đơn vị tính vẫn còn sản phẩm, không thể xóa"),

    // Catalog - Brand
    BRAND_CODE_DUPLICATED(HttpStatus.CONFLICT, "CATALOG_BRAND_001", "Mã thương hiệu đã tồn tại trong hệ thống"),
    BRAND_NOT_FOUND(HttpStatus.NOT_FOUND, "CATALOG_BRAND_002", "Không tìm thấy thương hiệu"),
    BRAND_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "CATALOG_BRAND_003", "Thương hiệu đã bị xóa"),
    BRAND_NOT_DELETED(HttpStatus.BAD_REQUEST, "CATALOG_BRAND_004", "Thương hiệu chưa bị xóa, không thể khôi phục"),
    BRAND_HAS_PRODUCTS(HttpStatus.BAD_REQUEST, "CATALOG_BRAND_005", "Thương hiệu vẫn còn sản phẩm, không thể xóa"),

    // Catalog - Product
    PRODUCT_CODE_DUPLICATED(HttpStatus.CONFLICT, "CATALOG_PRODUCT_001", "Mã sản phẩm đã tồn tại trong hệ thống"),
    PRODUCT_BARCODE_DUPLICATED(HttpStatus.CONFLICT, "CATALOG_PRODUCT_002", "Mã vạch đã tồn tại trong hệ thống"),
    PRODUCT_NOT_FOUND(HttpStatus.NOT_FOUND, "CATALOG_PRODUCT_003", "Không tìm thấy sản phẩm"),
    PRODUCT_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "CATALOG_PRODUCT_004", "Sản phẩm đã bị xóa"),
    PRODUCT_NOT_DELETED(HttpStatus.BAD_REQUEST, "CATALOG_PRODUCT_005", "Sản phẩm chưa bị xóa, không thể khôi phục"),
    ATTRIBUTE_TYPE_NOT_FOUND(HttpStatus.NOT_FOUND, "CATALOG_PRODUCT_006", "Không tìm thấy loại thuộc tính"),
    PRODUCT_ATTRIBUTE_VALUE_NOT_FOUND(HttpStatus.NOT_FOUND, "CATALOG_PRODUCT_007", "Không tìm thấy giá trị thuộc tính sản phẩm"),

    // Store
    STORE_NOT_FOUND(HttpStatus.NOT_FOUND, "STORE_001", "Không tìm thấy cửa hàng"),
    STORE_CODE_DUPLICATED(HttpStatus.CONFLICT, "STORE_002", "Mã cửa hàng đã tồn tại trong hệ thống"),
    STORE_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "STORE_003", "Cửa hàng đã bị xóa"),
    STORE_NOT_DELETED(HttpStatus.BAD_REQUEST, "STORE_004", "Cửa hàng chưa bị xóa, không thể khôi phục"),
    PRICE_OVERLAP(HttpStatus.CONFLICT, "STORE_005", "Khoảng thời gian áp dụng giá bị chồng lấn với một khoảng giá khác đang hoạt động"),
    ACTIVE_PRICE_CANNOT_BE_DELETED(HttpStatus.BAD_REQUEST, "STORE_006", "Không thể xóa giá bán đang có hiệu lực hoạt động"),
    ACTIVE_PRICE_CANNOT_BE_DRAFT(HttpStatus.BAD_REQUEST, "STORE_007", "Không thể chuyển trạng thái giá đang có hiệu lực hoạt động về bản nháp"),
    HISTORICAL_PRICE_CANNOT_BE_MODIFIED(HttpStatus.BAD_REQUEST, "STORE_008", "Không thể chỉnh sửa giá đã áp dụng trong quá khứ"),

    // Store Assignment
    STORE_ASSIGNMENT_NOT_FOUND(HttpStatus.NOT_FOUND, "STORE_ASSIGN_001", "Không tìm thấy thông tin phân công nhân viên"),
    STORE_ASSIGNMENT_DUPLICATED(HttpStatus.CONFLICT, "STORE_ASSIGN_002", "Nhân viên đã được phân công vào cửa hàng này trước đó"),
    STAFF_ALREADY_ACTIVE_ELSEWHERE(HttpStatus.CONFLICT, "STORE_ASSIGN_003", "Nhân viên đang có phân công hoạt động tại cửa hàng khác"),

    // Media
    FILE_FORMAT_NOT_SUPPORTED(HttpStatus.BAD_REQUEST, "MEDIA_001", "Định dạng file hoặc MIME type không được hỗ trợ"),
    FILE_UPLOAD_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "MEDIA_002", "Tải file lên hệ thống thất bại"),
    MEDIA_NOT_FOUND(HttpStatus.NOT_FOUND, "MEDIA_003", "Không tìm thấy file phương tiện"),
    MEDIA_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "MEDIA_004", "File phương tiện đã bị xóa"),
    MEDIA_NOT_DELETED(HttpStatus.BAD_REQUEST, "MEDIA_005", "File phương tiện chưa bị xóa, không thể khôi phục"),
    FILE_TOO_LARGE(HttpStatus.BAD_REQUEST, "MEDIA_006", "Kích thước file vượt quá giới hạn cho phép"),

    // Procurement - Supplier
    SUPPLIER_NOT_FOUND(HttpStatus.NOT_FOUND, "PROCUREMENT_001", "Không tìm thấy nhà cung cấp"),
    SUPPLIER_CODE_DUPLICATED(HttpStatus.CONFLICT, "PROCUREMENT_002", "Mã nhà cung cấp đã tồn tại trong hệ thống"),
    SUPPLIER_ALREADY_DELETED(HttpStatus.BAD_REQUEST, "PROCUREMENT_003", "Nhà cung cấp đã bị xóa"),
    SUPPLIER_NOT_DELETED(HttpStatus.BAD_REQUEST, "PROCUREMENT_004", "Nhà cung cấp chưa bị xóa, không thể khôi phục"),
    SUPPLIER_PHONE_DUPLICATED(HttpStatus.CONFLICT, "PROCUREMENT_005", "Số điện thoại nhà cung cấp đã tồn tại trên hệ thống"),
    SUPPLIER_EMAIL_DUPLICATED(HttpStatus.CONFLICT, "PROCUREMENT_006", "Email nhà cung cấp đã tồn tại trên hệ thống"),

    // Procurement - Purchase Order
    PURCHASE_ORDER_NOT_FOUND(HttpStatus.NOT_FOUND, "PROCUREMENT_100", "Không tìm thấy đơn đặt hàng"),
    PURCHASE_ORDER_CANNOT_BE_MODIFIED(HttpStatus.BAD_REQUEST, "PROCUREMENT_101", "Đơn hàng chỉ có thể chỉnh sửa khi ở trạng thái nháp (DRAFT)"),
    PURCHASE_ORDER_ITEM_NOT_FOUND(HttpStatus.NOT_FOUND, "PROCUREMENT_102", "Không tìm thấy dòng sản phẩm đặt hàng"),
    PURCHASE_ORDER_INVALID_QUANTITY(HttpStatus.BAD_REQUEST, "PROCUREMENT_103", "Số lượng thực nhận không hợp lệ hoặc vượt quá số lượng đặt mua"),
    PRODUCT_VARIANT_NOT_DISTRIBUTED(HttpStatus.BAD_REQUEST, "PROCUREMENT_104", "Sản phẩm/Biến thể chưa được phân phối hoặc đang ngưng hoạt động tại cửa hàng này"),
    PURCHASE_ORDER_CANNOT_BE_CANCELLED(HttpStatus.BAD_REQUEST, "PROCUREMENT_105", "Đơn hàng đã hoàn tất hoặc đã hủy, không thể thực hiện thao tác này");

    private final HttpStatus httpStatus;
    private final String code;
    private final String message;

    ErrorCode(HttpStatus httpStatus, String code, String message) {
        this.httpStatus = httpStatus;
        this.code = code;
        this.message = message;
    }
}
