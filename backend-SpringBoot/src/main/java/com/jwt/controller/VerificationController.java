package com.jwt.controller;

import com.jwt.dto.SendCodeRequest;
import com.jwt.dto.VerifyCodeRequest;
import com.jwt.service.MessageQueueService;
import com.jwt.service.VerificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/verification")
@RequiredArgsConstructor
public class VerificationController {

    private final VerificationService verificationService;
    private final MessageQueueService messageQueueService;

    @Value("${verification.code.expire-seconds:300}")
    private int expireSeconds;

    /**
     * 发送验证码
     */
    @PostMapping("/send-code")
    public ResponseEntity<?> sendCode(@Valid @RequestBody SendCodeRequest request) {
        boolean success = verificationService.sendVerificationCode(
            request.getEmail(), 
            request.getType()
        );

        if (success) {
            Map<String, Object> response = new HashMap<>();
            response.put("message", "验证码已发送，请查收邮件");
            response.put("expireSeconds", expireSeconds);
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "发送验证码失败"));
        }
    }

    /**
     * 验证验证码
     */
    @PostMapping("/verify-code")
    public ResponseEntity<?> verifyCode(@Valid @RequestBody VerifyCodeRequest request) {
        boolean valid = verificationService.verifyCode(
            request.getEmail(),
            request.getCode(),
            request.getType()
        );

        if (valid) {
            return ResponseEntity.ok(Map.of("message", "验证码验证成功"));
        } else {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "验证码错误或已过期"));
        }
    }

    /**
     * 获取队列状态（调试用）
     */
    @GetMapping("/queue-status")
    public ResponseEntity<?> getQueueStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("queueSize", messageQueueService.getQueueSize());
        return ResponseEntity.ok(status);
    }
}
