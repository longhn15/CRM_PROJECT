package com.crm.retail.modules.customer;

import com.crm.retail.BaseIntegrationTest;
import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.service.EmailService;
import com.crm.retail.modules.customer.constant.CustomerStatus;
import com.crm.retail.modules.customer.dto.request.CreateCustomerRequest;
import com.crm.retail.modules.customer.entity.Customer;
import com.crm.retail.modules.customer.repository.CustomerRepository;
import com.crm.retail.modules.customer.service.CustomerService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doNothing;

@Transactional
public class CustomerServiceTest extends BaseIntegrationTest {

    @Autowired
    private CustomerService customerService;

    @Autowired
    private CustomerRepository customerRepository;

    @MockBean
    private EmailService emailService;

    @Test
    void createCustomer_rejectsDuplicatedEmail() {
        doNothing().when(emailService).sendEmail(anyString(), anyString(), anyString());

        customerService.createCustomer(buildCustomerRequest("Nguyen Van A", "0900000001", "a@example.com"), "tester");

        Throwable thrown = catchThrowable(() -> customerService.createCustomer(
                buildCustomerRequest("Nguyen Van B", "0900000002", "a@example.com"), "tester"));

        assertThat(thrown).isInstanceOf(AppException.class);
        assertThat(((AppException) thrown).getErrorCode()).isEqualTo(ErrorCode.VALIDATION_FAILED);
        assertThat(((AppException) thrown).getCustomMessage()).contains("Email already exists");
    }

    @Test
    void createCustomer_rejectsDuplicatedPhone() {
        doNothing().when(emailService).sendEmail(anyString(), anyString(), anyString());

        customerService.createCustomer(buildCustomerRequest("Nguyen Van A", "0900000001", "a@example.com"), "tester");

        Throwable thrown = catchThrowable(() -> customerService.createCustomer(
                buildCustomerRequest("Nguyen Van B", "0900000001", "b@example.com"), "tester"));

        assertThat(thrown).isInstanceOf(AppException.class);
        assertThat(((AppException) thrown).getErrorCode()).isEqualTo(ErrorCode.VALIDATION_FAILED);
        assertThat(((AppException) thrown).getCustomMessage()).contains("Phone already exists");
    }

    @Test
    void createCustomer_persistsActiveCustomer() {
        doNothing().when(emailService).sendEmail(anyString(), anyString(), anyString());

        customerService.createCustomer(buildCustomerRequest("Nguyen Van A", "0900000001", "a@example.com"), "tester");

        Customer savedCustomer = customerRepository.findByEmail("a@example.com").orElseThrow();
        assertThat(savedCustomer.getCode()).startsWith("CUS");
        assertThat(savedCustomer.getStatus()).isEqualTo(CustomerStatus.ACTIVE);
    }

    private CreateCustomerRequest buildCustomerRequest(String fullName, String phone, String email) {
        return CreateCustomerRequest.builder()
                .fullName(fullName)
                .phone(phone)
                .email(email)
                .build();
    }
}
