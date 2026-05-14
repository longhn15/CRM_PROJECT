package com.crm.retail.modules.iam.dto.request;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ActionSearchRequest {
    private String keyword;
    private Boolean includeDeleted;

    @Builder.Default
    private Integer page = 1;

    @Builder.Default
    private Integer size = 10;
}
