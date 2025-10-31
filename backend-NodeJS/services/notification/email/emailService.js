// 邮件发送服务
const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.initialized = false;
  }

  // 初始化邮件服务
  initialize(config) {
    if (this.initialized) return;

    this.config = {
      host: config.host || process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(config.port || process.env.SMTP_PORT || 587),
      secure: config.secure !== undefined ? config.secure : (process.env.SMTP_SECURE === 'true'),
      auth: {
        user: config.user || process.env.SMTP_USER,
        pass: config.pass || process.env.SMTP_PASS
      }
    };

    this.transporter = nodemailer.createTransport(this.config);
    this.initialized = true;
    console.log('✅ 邮件服务初始化成功');
  }

  // 发送邮件
  async sendMail({ to, subject, html, text }) {
    if (!this.initialized) {
      throw new Error('邮件服务未初始化');
    }

    try {
      const mailOptions = {
        from: `"验证码服务" <${this.config.auth.user}>`,
        to,
        subject,
        html,
        text: text || subject
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log(`✅ 邮件发送成功: ${to} - ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error(`❌ 邮件发送失败: ${to}`, error.message);
      throw new Error(`邮件发送失败: ${error.message}`);
    }
  }

  // 验证邮件服务配置
  async verify() {
    if (!this.initialized) {
      throw new Error('邮件服务未初始化');
    }

    try {
      await this.transporter.verify();
      console.log('✅ 邮件服务配置验证成功');
      return true;
    } catch (error) {
      console.error('❌ 邮件服务配置验证失败:', error.message);
      throw error;
    }
  }
}

module.exports = new EmailService();
