package com.crm.retail.modules.user.dto.request;

import com.crm.retail.modules.user.constant.DepartmentStatus;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentSearchRequest {
    private String keyword;
    private DepartmentStatus status;
    private Boolean includeDeleted;

    @Builder.Default
    private Integer page = 1;

    @Builder.Default
    private Integer size = 10;
}
