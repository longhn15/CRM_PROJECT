package com.crm.retail.modules.customer.dto.response;

import com.crm.retail.modules.customer.constant.CustomerStatus;
import com.crm.retail.modules.customer.constant.GenderCode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerResponse {

    private String id;
    private String code;
    private String fullName;
    private String phone;
    private String email;
    private GenderCode genderCode;
    private LocalDate dob;
    private CustomerStatus status;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
    private List<com.crm.retail.modules.customer.dto.response.CustomerAddressResponse> addresses;
}
