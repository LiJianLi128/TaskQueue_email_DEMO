// 验证码生成与验证服务
const { getRedisClient } = require('../../utils/redisClient');

class VerificationCodeService {
  constructor() {
    this.CODE_LENGTH = 6;
    this.CODE_EXPIRE = 300; // 5分钟
    this.MAX_ATTEMPTS = 5; // 最大验证次数
  }

  // 生成验证码
  generateCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // 存储验证码到Redis
  async saveCode(email, code, type = 'register') {
    const redis = await getRedisClient();
    const key = `verification:${type}:${email}`;
    const attemptsKey = `verification:attempts:${type}:${email}`;
    
    await redis.setEx(key, this.CODE_EXPIRE, code);
    await redis.del(attemptsKey); // 重置验证次数
    
    return { expiresIn: this.CODE_EXPIRE };
  }

  // 验证验证码
  async verifyCode(email, code, type = 'register') {
    const redis = await getRedisClient();
    const key = `verification:${type}:${email}`;
    const attemptsKey = `verification:attempts:${type}:${email}`;
    
    // 检查验证次数
    const attempts = await redis.get(attemptsKey);
    if (attempts && parseInt(attempts) >= this.MAX_ATTEMPTS) {
      throw new Error('验证次数过多，请重新获取验证码');
    }
    
    // 获取存储的验证码
    const storedCode = await redis.get(key);
    if (!storedCode) {
      throw new Error('验证码已过期或不存在');
    }
    
    // 增加验证次数
    await redis.incr(attemptsKey);
    await redis.expire(attemptsKey, this.CODE_EXPIRE);
    
    // 验证码匹配
    if (storedCode !== code) {
      throw new Error('验证码错误');
    }
    
    // 验证成功，删除验证码
    await redis.del(key);
    await redis.del(attemptsKey);
    
    return true;
  }

  // 检查验证码发送频率限制
  async checkRateLimit(email, type = 'register') {
    const redis = await getRedisClient();
    const rateLimitKey = `verification:ratelimit:${type}:${email}`;
    
    const lastSent = await redis.get(rateLimitKey);
    if (lastSent) {
      const waitTime = 60 - (Date.now() - parseInt(lastSent)) / 1000;
      if (waitTime > 0) {
        throw new Error(`请等待 ${Math.ceil(waitTime)} 秒后再试`);
      }
    }
    
    await redis.setEx(rateLimitKey, 60, Date.now().toString());
  }
}

module.exports = new VerificationCodeService();
