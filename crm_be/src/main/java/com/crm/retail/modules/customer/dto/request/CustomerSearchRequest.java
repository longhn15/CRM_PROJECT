package com.crm.retail.modules.customer.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerSearchRequest {

    private String keyword;
    private String customerType;
    private String status;
    private Boolean includeDeleted;
    private Integer page;
    private Integer size;
    private String sortBy;
    private String sortDirection;
}
