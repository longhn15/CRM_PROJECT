package com.crm.retail.modules.catalog.dto.request;

import com.crm.retail.modules.catalog.constant.UnitStatus;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateUnitRequest {
    @Size(max = 255, message = "Tên đơn vị tính không được vượt quá 255 ký tự")
    private String name;

    private UnitStatus status;
}
