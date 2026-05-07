package com.crm.retail.common.service;

public interface EmailService {
    void sendEmail(String to, String subject, String htmlContent);
    void sendSetupPasswordEmail(String to, String fullName, String setupLink);
    void sendOtpEmail(String email, String otp);
    void sendUserApprovalEmail(String to, String username, String loginUrl);
}
