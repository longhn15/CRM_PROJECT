package com.crm.retail.modules.store.dto.request;

import com.crm.retail.modules.store.constant.AssignmentStatus;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignmentSearchRequest {
    private String keyword;
    private String storeId;
    private String staffId;
    private AssignmentStatus status;

    @Builder.Default
    private Integer page = 1;

    @Builder.Default
    private Integer size = 10;
}
