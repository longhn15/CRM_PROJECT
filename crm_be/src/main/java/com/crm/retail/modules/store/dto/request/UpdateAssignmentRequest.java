package com.crm.retail.modules.store.dto.request;

import com.crm.retail.modules.store.constant.AssignmentStatus;
import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateAssignmentRequest {

    private LocalDate joinedAt;

    private LocalDate leftAt;

    private AssignmentStatus status;
}
