// 队列管理器 - 统一入口
const emailQueue = require('./emailQueue');
const smsQueue = require('./smsQueue');
const emailService = require('../notification/email/emailService');
const smsService = require('../notification/sms/smsService');

class QueueManager {
  constructor() {
    this.initialized = false;
  }

  // 初始化所有队列和服务
  async initialize(config = {}) {
    if (this.initialized) {
      console.log('⚠️  队列管理器已初始化');
      return;
    }

    try {
      // Redis配置
      const redisConfig = {
        host: config.redisHost || process.env.REDIS_HOST || 'localhost',
        port: config.redisPort || process.env.REDIS_PORT || 6379,
        password: config.redisPassword || process.env.REDIS_PASSWORD,
        db: config.redisDb || 1
      };

      // 初始化邮件服务
      emailService.initialize({
        host: config.smtpHost || process.env.SMTP_HOST,
        port: config.smtpPort || process.env.SMTP_PORT,
        user: config.smtpUser || process.env.SMTP_USER,
        pass: config.smtpPass || process.env.SMTP_PASS
      });

      // 验证邮件服务（非阻塞）
      try {
        await emailService.verify();
      } catch (error) {
        console.warn('⚠️  邮件服务验证失败，但继续启动:', error.message);
      }

      // 初始化邮件队列
      emailQueue.initialize(redisConfig);

      // 初始化短信队列（可选）
      if (config.enableSms) {
        smsService.initialize(config.sms || {});
        smsQueue.initialize(redisConfig);
      }

      this.initialized = true;
      console.log('✅ 队列管理器初始化完成');
    } catch (error) {
      console.error('❌ 队列管理器初始化失败:', error.message);
      throw error;
    }
  }

  // 发送验证码邮件
  async sendVerificationEmail(email, code, type = 'register') {
    return await emailQueue.addJob('verification_code', {
      to: email,
      code,
      type
    });
  }

  // 发送注册成功邮件
  async sendRegistrationSuccessEmail(email, username) {
    return await emailQueue.addJob('registration_success', {
      to: email,
      username
    }, {
      priority: 2 // 较低优先级
    });
  }

  // 发送验证码短信（预留）
  async sendVerificationSms(phone, code, type = 'register') {
    return await smsQueue.addJob('verification_code', {
      phone,
      code,
      type
    });
  }

  // 获取队列统计
  async getStats() {
    const stats = {
      email: await emailQueue.getStats(),
      sms: smsQueue.queue ? await smsQueue.getStats() : null
    };
    return stats;
  }

  // 关闭所有队列
  async close() {
    await emailQueue.close();
    await smsQueue.close();
    this.initialized = false;
    console.log('📪 队列管理器已关闭');
  }
}

module.exports = new QueueManager();
