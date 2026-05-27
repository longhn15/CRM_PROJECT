package com.crm.retail.modules.procurement.dto.request;

import com.crm.retail.modules.procurement.constant.SupplierStatus;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SupplierSearchRequest {
    private String keyword;
    private SupplierStatus status;
    private String supplierGroupId;
    private String province;
    private String district;
    private String ward;
    private Boolean includeDeleted;

    @Builder.Default
    private Integer page = 1;

    @Builder.Default
    private Integer size = 10;
}
