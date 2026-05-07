package com.crm.retail.modules.user.dto.request;

import com.crm.retail.modules.user.constant.DepartmentStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateDepartmentRequest {

    @NotBlank(message = "Tên phòng ban không được để trống")
    @Size(max = 255, message = "Tên phòng ban không quá 255 ký tự")
    private String name;

    private String description;

    @NotNull(message = "Trạng thái không được để trống")
    private DepartmentStatus status;
}
