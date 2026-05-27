package com.crm.retail.modules.procurement.dto.response;

import com.crm.retail.modules.procurement.constant.SupplierStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class SupplierResponse {
    private String id;
    private String code;
    private String name;
    private String supplierGroupId;
    private String taxCode;

    // Liên hệ
    private String contactName;
    private String phone;
    private String email;
    private String website;

    // Địa chỉ
    private String addressLine;
    private String ward;
    private String district;
    private String province;

    // Tài chính
    private String bankName;
    private String bankAccountNo;
    private String bankAccountName;
    private String currencyCode;

    // Quản trị
    private SupplierStatus status;
    private String note;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
    private LocalDateTime deletedAt;
    private String deletedBy;
}
