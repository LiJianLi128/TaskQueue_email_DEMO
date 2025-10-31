// 短信发送服务（预留接口）
class SmsService {
  constructor() {
    this.initialized = false;
  }

  // 初始化短信服务
  initialize(config) {
    this.config = config;
    this.initialized = true;
    console.log('✅ 短信服务初始化成功（预留）');
  }

  // 发送短信
  async sendSms({ phone, content }) {
    if (!this.initialized) {
      throw new Error('短信服务未初始化');
    }

    // TODO: 集成实际的短信服务商（阿里云、腾讯云等）
    console.log(`📱 短信发送（模拟）: ${phone} - ${content}`);
    return { success: true, messageId: `sms_${Date.now()}` };
  }
}

module.exports = new SmsService();
