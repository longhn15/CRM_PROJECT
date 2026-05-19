package com.crm.retail.modules.customer.dto.request;

import com.crm.retail.modules.customer.constant.CustomerStatus;
import com.crm.retail.modules.customer.constant.GenderCode;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateCustomerRequest {

    @Size(max = 255, message = "Full name must not exceed 255 characters")
    private String fullName;

    @Email(message = "Email must be valid")
    @Size(max = 255, message = "Email must not exceed 255 characters")
    private String email;

    @Size(max = 20, message = "Phone number must not exceed 20 characters")
    private String phone;

    private CustomerStatus status;

    private GenderCode genderCode;

    private LocalDate dob;

    private List<CustomerAddressRequest> addresses;
}
