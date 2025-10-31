package com.jwt.config;

import com.jwt.service.EmailService;
import com.jwt.service.MessageQueueService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;

import java.util.Map;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class MessageQueueConfig implements CommandLineRunner {

    private final MessageQueueService messageQueueService;
    private final EmailService emailService;

    @Override
    public void run(String... args) {
        // 注册验证码邮件处理器
        messageQueueService.registerHandler("verification_email", data -> {
            try {
                String to = (String) data.get("to");
                String code = (String) data.get("code");
                Integer expireMinutes = (Integer) data.get("expireMinutes");

                boolean success = emailService.sendVerificationCode(to, code, expireMinutes);
                if (success) {
                    log.info("验证码邮件任务执行成功: {}", to);
                } else {
                    log.error("验证码邮件任务执行失败: {}", to);
                }
            } catch (Exception e) {
                log.error("验证码邮件任务异常: {}", e.getMessage(), e);
            }
        });

        // 注册欢迎邮件处理器
        messageQueueService.registerHandler("welcome_email", data -> {
            try {
                String to = (String) data.get("to");
                String username = (String) data.get("username");

                boolean success = emailService.sendWelcomeEmail(to, username);
                if (success) {
                    log.info("欢迎邮件任务执行成功: {}", to);
                } else {
                    log.error("欢迎邮件任务执行失败: {}", to);
                }
            } catch (Exception e) {
                log.error("欢迎邮件任务异常: {}", e.getMessage(), e);
            }
        });

        // 启动消息队列
        messageQueueService.start();
        log.info("所有通知处理器注册完成");
    }
}
