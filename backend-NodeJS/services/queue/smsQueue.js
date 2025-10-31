// 短信队列处理（预留）
const Queue = require('bull');
const smsService = require('../notification/sms/smsService');

class SmsQueue {
  constructor() {
    this.queue = null;
  }

  // 初始化队列
  initialize(redisConfig) {
    this.queue = new Queue('sms', {
      redis: {
        host: redisConfig.host,
        port: redisConfig.port,
        password: redisConfig.password,
        db: redisConfig.db || 2
      },
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: 100,
        removeOnFail: 200
      }
    });

    this.queue.process(async (job) => {
      const { type, data } = job.data;
      console.log(`📱 处理短信任务: ${type} - ${data.phone}`);
      
      // TODO: 实现具体的短信发送逻辑
      return await smsService.sendSms(data);
    });

    this.queue.on('completed', (job, result) => {
      console.log(`✅ 短信任务完成: ${job.id}`, result);
    });

    this.queue.on('failed', (job, err) => {
      console.error(`❌ 短信任务失败: ${job.id}`, err.message);
    });

    console.log('✅ 短信队列初始化成功（预留）');
  }

  async addJob(type, data, options = {}) {
    if (!this.queue) {
      throw new Error('短信队列未初始化');
    }
    return await this.queue.add({ type, data }, options);
  }

  async close() {
    if (this.queue) {
      await this.queue.close();
      console.log('📪 短信队列已关闭');
    }
  }
}

module.exports = new SmsQueue();
