package com.crm.retail.modules.store.dto.request;

import com.crm.retail.modules.store.constant.AssignmentStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateAssignmentRequest {

    @NotBlank(message = "Mã cửa hàng không được để trống")
    private String storeId;

    @NotBlank(message = "Mã nhân sự không được để trống")
    private String staffId;

    private LocalDate joinedAt;

    private LocalDate leftAt;

    private AssignmentStatus status;
}
