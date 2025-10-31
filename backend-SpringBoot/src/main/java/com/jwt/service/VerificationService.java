package com.jwt.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class VerificationService {

    private final StringRedisTemplate redisTemplate;
    private final MessageQueueService messageQueueService;

    @Value("${verification.code.expire-seconds:300}")
    private int expireSeconds;

    @Value("${verification.code.length:6}")
    private int codeLength;

    private static final String REDIS_KEY_PREFIX = "verification_code:";
    private static final SecureRandom RANDOM = new SecureRandom();

    /**
     * 生成验证码
     */
    private String generateCode() {
        StringBuilder code = new StringBuilder();
        for (int i = 0; i < codeLength; i++) {
            code.append(RANDOM.nextInt(10));
        }
        return code.toString();
    }

    /**
     * 发送验证码
     */
    public boolean sendVerificationCode(String email, String type) {
        try {
            // 生成验证码
            String code = generateCode();

            // 存储到Redis
            String redisKey = REDIS_KEY_PREFIX + type + ":" + email;
            redisTemplate.opsForValue().set(redisKey, code, expireSeconds, TimeUnit.SECONDS);

            log.info("验证码已生成: {}, 类型: {}, 验证码: {}", email, type, code);

            // 加入消息队列异步发送
            messageQueueService.enqueue("verification_email", 
                java.util.Map.of(
                    "to", email,
                    "code", code,
                    "expireMinutes", expireSeconds / 60
                )
            );

            return true;

        } catch (Exception e) {
            log.error("发送验证码失败: {}", e.getMessage(), e);
            return false;
        }
    }

    /**
     * 验证验证码
     */
    public boolean verifyCode(String email, String code, String type) {
        try {
            String redisKey = REDIS_KEY_PREFIX + type + ":" + email;
            String storedCode = redisTemplate.opsForValue().get(redisKey);

            if (storedCode == null) {
                log.warn("验证码不存在或已过期: {}", email);
                return false;
            }

            if (!storedCode.equals(code)) {
                log.warn("验证码错误: {}", email);
                return false;
            }

            // 验证成功，删除验证码
            redisTemplate.delete(redisKey);
            log.info("验证码验证成功: {}", email);
            return true;

        } catch (Exception e) {
            log.error("验证验证码失败: {}", e.getMessage(), e);
            return false;
        }
    }
}
