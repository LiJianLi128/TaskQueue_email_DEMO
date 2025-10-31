package com.jwt.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    /**
     * 发送HTML邮件
     */
    public boolean sendHtmlEmail(String to, String subject, String content) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(content, true);

            mailSender.send(message);
            log.info("邮件发送成功: {}", to);
            return true;

        } catch (MessagingException e) {
            log.error("邮件发送失败: {}, 错误: {}", to, e.getMessage());
            return false;
        }
    }

    /**
     * 发送验证码邮件
     */
    public boolean sendVerificationCode(String to, String code, int expireMinutes) {
        String subject = "邮箱验证码";
        String content = String.format("""
            <html>
            <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
                <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                    <h2 style="color: #2E86C1; text-align: center;">邮箱验证码</h2>
                    <p style="font-size: 16px; color: #333;">您好，</p>
                    <p style="font-size: 16px; color: #333;">您的验证码是：</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <span style="font-size: 32px; font-weight: bold; color: #2E86C1; letter-spacing: 5px; padding: 15px 30px; background-color: #f0f8ff; border-radius: 5px; display: inline-block;">
                            %s
                        </span>
                    </div>
                    <p style="font-size: 14px; color: #666;">
                        验证码有效期为 <strong>%d 分钟</strong>，请尽快使用。
                    </p>
                    <p style="font-size: 14px; color: #666;">
                        如果这不是您的操作，请忽略此邮件。
                    </p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                    <p style="font-size: 12px; color: #999; text-align: center;">
                        这是一封自动发送的邮件，请勿回复。
                    </p>
                </div>
            </body>
            </html>
            """, code, expireMinutes);

        return sendHtmlEmail(to, subject, content);
    }

    /**
     * 发送欢迎邮件
     */
    public boolean sendWelcomeEmail(String to, String username) {
        String subject = "欢迎注册";
        String content = String.format("""
            <html>
            <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
                <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                    <h2 style="color: #27AE60; text-align: center;">🎉 欢迎加入！</h2>
                    <p style="font-size: 16px; color: #333;">亲爱的 <strong>%s</strong>，</p>
                    <p style="font-size: 16px; color: #333;">
                        恭喜您成功注册！感谢您的加入。
                    </p>
                    <p style="font-size: 16px; color: #333;">
                        现在您可以开始使用我们的服务了。
                    </p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                    <p style="font-size: 12px; color: #999; text-align: center;">
                        这是一封自动发送的邮件，请勿回复。
                    </p>
                </div>
            </body>
            </html>
            """, username);

        return sendHtmlEmail(to, subject, content);
    }
}
