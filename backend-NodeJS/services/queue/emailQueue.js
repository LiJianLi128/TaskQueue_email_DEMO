// 邮件队列处理
const Queue = require('bull');
const emailService = require('../notification/email/emailService');
const EmailTemplates = require('../notification/email/templates');
const codeService = require('../verification/codeService');

class EmailQueue {
  constructor() {
    this.queue = null;
  }

  // 初始化队列
  initialize(redisConfig) {
    this.queue = new Queue('email', {
      redis: {
        host: redisConfig.host,
        port: redisConfig.port,
        password: redisConfig.password,
        db: redisConfig.db || 1 // 使用不同的DB避免冲突
      },
      defaultJobOptions: {
        attempts: 3, // 失败重试3次
        backoff: {
          type: 'exponential',
          delay: 2000 // 指数退避，初始2秒
        },
        removeOnComplete: 100, // 保留最近100个完成的任务
        removeOnFail: 200 // 保留最近200个失败的任务
      }
    });

    // 处理邮件发送任务
    this.queue.process(async (job) => {
      const { type, data } = job.data;
      console.log(`📧 处理邮件任务: ${type} - ${data.to}`);

      switch (type) {
        case 'verification_code':
          return await this.sendVerificationCode(data);
        case 'registration_success':
          return await this.sendRegistrationSuccess(data);
        default:
          throw new Error(`未知的邮件类型: ${type}`);
      }
    });

    // 任务完成事件
    this.queue.on('completed', (job, result) => {
      console.log(`✅ 邮件任务完成: ${job.id}`, result);
    });

    // 任务失败事件
    this.queue.on('failed', (job, err) => {
      console.error(`❌ 邮件任务失败: ${job.id}`, err.message);
    });

    console.log('✅ 邮件队列初始化成功');
  }

  // 发送验证码邮件
  async sendVerificationCode({ to, code, type }) {
    const template = EmailTemplates.verificationCode(code, 5);
    await emailService.sendMail({
      to,
      subject: template.subject,
      html: template.html
    });
    return { to, type: 'verification_code', sent: true };
  }

  // 发送注册成功邮件
  async sendRegistrationSuccess({ to, username }) {
    const template = EmailTemplates.registrationSuccess(username);
    await emailService.sendMail({
      to,
      subject: template.subject,
      html: template.html
    });
    return { to, type: 'registration_success', sent: true };
  }

  // 添加任务到队列
  async addJob(type, data, options = {}) {
    if (!this.queue) {
      throw new Error('邮件队列未初始化');
    }

    const job = await this.queue.add(
      { type, data },
      {
        priority: options.priority || 1,
        delay: options.delay || 0,
        ...options
      }
    );

    console.log(`📬 邮件任务已入队: ${job.id} - ${type}`);
    return job;
  }

  // 获取队列统计信息
  async getStats() {
    if (!this.queue) return null;

    const [waiting, active, completed, failed, delayed] = await Promise.all([
      this.queue.getWaitingCount(),
      this.queue.getActiveCount(),
      this.queue.getCompletedCount(),
      this.queue.getFailedCount(),
      this.queue.getDelayedCount()
    ]);

    return { waiting, active, completed, failed, delayed };
  }

  // 清空队列
  async clean() {
    if (!this.queue) return;
    await this.queue.clean(0, 'completed');
    await this.queue.clean(0, 'failed');
    console.log('🧹 邮件队列已清空');
  }

  // 关闭队列
  async close() {
    if (this.queue) {
      await this.queue.close();
      console.log('📪 邮件队列已关闭');
    }
  }
}

module.exports = new EmailQueue();
