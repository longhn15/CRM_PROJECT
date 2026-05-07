package com.crm.retail.common.service.impl;

import com.crm.retail.common.service.EmailService;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    @Override
    @Async
    public void sendEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message,
                    MimeMessageHelper.MULTIPART_MODE_MIXED_RELATED,
                    StandardCharsets.UTF_8.name());

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("HTML Email sent successfully to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send HTML email to {}: {}", to, e.getMessage());
        }
    }

    @Override
    public void sendSetupPasswordEmail(String to, String fullName, String setupLink) {
        String subject = "Thiết lập mật khẩu tài khoản CRM";
        String htmlContent = String.format(
                "<h3>Chào %s,</h3>" +
                        "<p>Tài khoản CRM của bạn đã được tạo thành công.</p>" +
                        "<p>Vui lòng click vào link dưới đây để thiết lập mật khẩu (Link có hiệu lực trong 72 giờ):</p>"
                        +
                        "<p><a href='%s'>Thiết lập mật khẩu</a></p>" +
                        "<p>Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này.</p>" +
                        "<br/>" +
                        "<p>Trân trọng,</p>" +
                        "<p>Đội ngũ Admin CRM</p>",
                fullName, setupLink);
        sendEmail(to, subject, htmlContent);
    }

    @Override
    public void sendOtpEmail(String email, String otp) {
        String subject = "Mã xác thực OTP cấp lại mật khẩu";
        String htmlContent = String.format(
                "<html>" +
                        "<body>" +
                        "<h2>Yêu cầu cấp lại mật khẩu</h2>" +
                        "<p>Chào bạn,</p>" +
                        "<p>Chúng tôi nhận được yêu cầu cấp lại mật khẩu cho tài khoản liên kết với email này.</p>" +
                        "<p>Mã xác thực OTP của bạn là: <b style='font-size: 20px; color: #4CAF50;'>%s</b></p>" +
                        "<p>Mã này có hiệu lực trong vòng <b>5 phút</b>. Nếu không phải bạn yêu cầu, hãy bỏ qua email này.</p>"
                        +
                        "<br/>" +
                        "<p>Trân trọng,<br/>Đội ngũ Quản trị CRM</p>" +
                        "</body>" +
                        "</html>",
                otp);
        sendEmail(email, subject, htmlContent);
    }

    @Override
    public void sendUserApprovalEmail(String to, String username, String loginUrl) {
        String subject = "Tài khoản CRM của bạn đã được kích hoạt";
        String htmlContent = String.format(
                "<html>" +
                        "<body>" +
                        "<h2>Chào %s,</h2>" +
                        "<p>Chúc mừng! Tài khoản của bạn tại hệ thống <b>CRM Retail</b> đã được quản trị viên phê duyệt.</p>" +
                        "<p>Bây giờ bạn đã có thể đăng nhập và sử dụng các tính năng của hệ thống.</p>" +
                        "<br/>" +
                        String.format(
                                "<a href='%s' style='background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>Đăng nhập ngay</a>",
                                loginUrl) +
                        "<br/><br/>" +
                        "<p>Trân trọng,<br/>Đội ngũ Quản trị</p>" +
                        "</body>" +
                        "</html>",
                username);
        sendEmail(to, subject, htmlContent);
    }
}
