# 邮件验证码功能

## 快速开始

1. 确保 Redis 和 MySQL 已启动
2. 配置 `.env` 中的 SMTP 邮箱信息
3. 启动服务：`npm run dev`

## API 接口

### 1. 发送验证码
```
POST /api/verification/send-code
Body: { "email": "test@example.com", "type": "register" }
```

### 2. 验证验证码
```
POST /api/verification/verify-code
Body: { "email": "test@example.com", "code": "123456", "type": "register" }
```

### 3. 注册（需要验证码）
```
POST /api/auth/register
Body: {
  "username": "testuser",
  "email": "test@example.com",
  "password": "123456",
  "verificationCode": "123456"
}
```

### 4. 查看队列状态
```
GET /api/verification/queue-stats
```

## 架构说明

- `services/queue/` - Bull 队列管理（邮件、短信）
- `services/notification/` - 通知服务（邮件、短信）
- `services/verification/` - 验证码生成与验证
- 使用 Redis 存储验证码（5分钟过期）
- 异步队列处理，失败自动重试3次
- 发送频率限制：60秒/次

## 扩展短信功能

在 `services/notification/sms/smsService.js` 中实现具体的短信服务商接口即可。
