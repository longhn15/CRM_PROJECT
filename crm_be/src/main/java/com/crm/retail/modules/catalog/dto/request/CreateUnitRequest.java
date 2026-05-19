package com.crm.retail.modules.catalog.dto.request;

import com.crm.retail.modules.catalog.constant.UnitStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateUnitRequest {
    @NotBlank(message = "Mã đơn vị tính không được để trống")
    @Size(max = 50, message = "Mã đơn vị tính không được vượt quá 50 ký tự")
    private String code;

    @NotBlank(message = "Tên đơn vị tính không được để trống")
    @Size(max = 255, message = "Tên đơn vị tính không được vượt quá 255 ký tự")
    private String name;

    private UnitStatus status = UnitStatus.ACTIVE;
}
