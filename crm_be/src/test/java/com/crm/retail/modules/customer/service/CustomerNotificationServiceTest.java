package com.crm.retail.modules.customer.service;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.crm.retail.common.service.EmailService;
import com.crm.retail.modules.customer.entity.Customer;

@ExtendWith(MockitoExtension.class)
public class CustomerNotificationServiceTest {

    @Mock
    EmailService emailService;

    @InjectMocks
    CustomerNotificationService notificationService;

    @Test
    void sendCreatedNotification_sendsEmail_whenEmailPresent() {
        Customer c = new Customer();
        c.setEmail("test@example.com");
        c.setFullName("Nguyen Van A");
        c.setCode("CUS0001");

        // EmailService.sendEmail is void; just call and verify interaction
        notificationService.sendCreatedNotification(c);

        verify(emailService).sendEmail(org.mockito.Mockito.eq("test@example.com"), org.mockito.Mockito.anyString(), org.mockito.Mockito.anyString());
    }
}
