package com.crm.retail.modules.procurement.dto.request;

import com.crm.retail.modules.procurement.constant.SupplierStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateSupplierRequest {
    @NotBlank(message = "Mã nhà cung cấp không được để trống")
    @Size(max = 50, message = "Mã nhà cung cấp không được vượt quá 50 ký tự")
    private String code;

    @NotBlank(message = "Tên nhà cung cấp không được để trống")
    @Size(max = 255, message = "Tên nhà cung cấp không được vượt quá 255 ký tự")
    private String name;

    @Size(max = 36)
    private String supplierGroupId;

    @Size(max = 50, message = "Mã số thuế không được vượt quá 50 ký tự")
    private String taxCode;

    @Size(max = 255, message = "Tên người liên hệ không được vượt quá 255 ký tự")
    private String contactName;

    @Size(max = 50, message = "Số điện thoại không được vượt quá 50 ký tự")
    private String phone;

    @Email(message = "Email không hợp lệ")
    @Size(max = 255, message = "Email không được vượt quá 255 ký tự")
    private String email;

    @Size(max = 255, message = "Website không được vượt quá 255 ký tự")
    private String website;

    @Size(max = 255, message = "Địa chỉ không được vượt quá 255 ký tự")
    private String addressLine;

    @Size(max = 255, message = "Tên Phường/Xã không được vượt quá 255 ký tự")
    private String ward;

    @Size(max = 255, message = "Tên Quận/Huyện không được vượt quá 255 ký tự")
    private String district;

    @Size(max = 255, message = "Tên Tỉnh/Thành phố không được vượt quá 255 ký tự")
    private String province;

    @Size(max = 255, message = "Tên ngân hàng không được vượt quá 255 ký tự")
    private String bankName;

    @Size(max = 50, message = "Số tài khoản ngân hàng không được vượt quá 50 ký tự")
    private String bankAccountNo;

    @Size(max = 255, message = "Tên chủ tài khoản không được vượt quá 255 ký tự")
    private String bankAccountName;

    @Size(max = 3, message = "Mã tiền tệ không được vượt quá 3 ký tự")
    private String currencyCode = "VND";

    @NotNull(message = "Trạng thái không được để trống")
    private SupplierStatus status = SupplierStatus.ACTIVE;

    private String note;
}
