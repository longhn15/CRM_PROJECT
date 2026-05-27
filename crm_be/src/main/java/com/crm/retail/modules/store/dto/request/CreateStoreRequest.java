package com.crm.retail.modules.store.dto.request;

import com.crm.retail.modules.store.constant.StoreStatus;
import com.crm.retail.modules.store.constant.StoreType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalTime;

@Data
public class CreateStoreRequest {
    @NotBlank(message = "Mã cửa hàng không được để trống")
    @Size(max = 50, message = "Mã cửa hàng không được vượt quá 50 ký tự")
    private String code;

    @NotBlank(message = "Tên cửa hàng không được để trống")
    @Size(max = 255, message = "Tên cửa hàng không được vượt quá 255 ký tự")
    private String name;

    @NotNull(message = "Loại cửa hàng không được để trống")
    private StoreType type;

    @Size(max = 50, message = "Số điện thoại không được vượt quá 50 ký tự")
    private String phone;

    @Email(message = "Email không hợp lệ")
    @Size(max = 255, message = "Email không được vượt quá 255 ký tự")
    private String email;

    @Size(max = 255, message = "Địa chỉ không được vượt quá 255 ký tự")
    private String addressLine;

    @Size(max = 100, message = "Phường/Xã không được vượt quá 100 ký tự")
    private String ward;

    @Size(max = 100, message = "Quận/Huyện không được vượt quá 100 ký tự")
    private String district;

    @Size(max = 100, message = "Tỉnh/Thành phố không được vượt quá 100 ký tự")
    private String province;

    private StoreStatus status = StoreStatus.ACTIVE;

    @NotNull(message = "Giờ mở cửa không được để trống")
    private LocalTime openedAt;

    @NotNull(message = "Giờ đóng cửa không được để trống")
    private LocalTime closedAt;
}
