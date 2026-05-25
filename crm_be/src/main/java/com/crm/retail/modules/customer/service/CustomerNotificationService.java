package com.crm.retail.modules.customer.service;

import org.springframework.stereotype.Service;

import com.crm.retail.common.service.EmailService;
import com.crm.retail.modules.customer.entity.Customer;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class CustomerNotificationService {

    private final EmailService emailService;

    public void sendCreatedNotification(Customer customer) {
        if (customer == null || customer.getEmail() == null || customer.getEmail().isEmpty()) {
            return;
        }

        try {
            String subject = "[CRM] Thông báo: Tài khoản khách hàng đã được tạo";
            String html = String.format(
                "<p>Chào bạn,</p><p>Khách hàng <b>%s</b> đã được tạo trong hệ thống CRM với mã <b>%s</b>.</p><p>Nếu bạn không thực hiện yêu cầu này, vui lòng liên hệ quản trị viên.</p>",
                customer.getFullName(), customer.getCode()
            );
            emailService.sendEmail(customer.getEmail(), subject, html);
        } catch (Exception ex) {
            log.warn("Failed to send notification email to {}: {}", customer.getEmail(), ex.getMessage());
        }
    }
}
