package com.crm.retail.modules.catalog.dto.response;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
public class AttributeTypeResponse {
    private String id;
    private String name;
    private String code;
    private LocalDateTime createdAt;
}
