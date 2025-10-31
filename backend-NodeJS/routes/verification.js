// 验证码相关路由
const express = require('express');
const { body, validationResult } = require('express-validator');
const codeService = require('../services/verification/codeService');
const queueManager = require('../services/queue');

const router = express.Router();

// 发送验证码
router.post('/send-code',
  [
    body('email').isEmail().withMessage('邮箱格式不正确'),
    body('type').optional().isIn(['register', 'login', 'reset']).withMessage('类型不正确')
  ],
  async (req, res) => {
    try {
      // 验证请求参数
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: '参数验证失败',
          errors: errors.array()
        });
      }

      const { email, type = 'register' } = req.body;

      // 检查发送频率限制
      await codeService.checkRateLimit(email, type);

      // 生成验证码
      const code = codeService.generateCode();

      // 保存验证码到Redis
      const { expiresIn } = await codeService.saveCode(email, code, type);

      // 异步发送邮件（加入队列）
      await queueManager.sendVerificationEmail(email, code, type);

      res.json({
        message: '验证码已发送，请查收邮件',
        expiresIn,
        email
      });
    } catch (error) {
      console.error('发送验证码失败:', error);
      res.status(400).json({
        message: error.message || '发送验证码失败'
      });
    }
  }
);

// 验证验证码
router.post('/verify-code',
  [
    body('email').isEmail().withMessage('邮箱格式不正确'),
    body('code').isLength({ min: 6, max: 6 }).withMessage('验证码格式不正确'),
    body('type').optional().isIn(['register', 'login', 'reset']).withMessage('类型不正确')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: '参数验证失败',
          errors: errors.array()
        });
      }

      const { email, code, type = 'register' } = req.body;

      // 验证验证码
      await codeService.verifyCode(email, code, type);

      res.json({
        message: '验证成功',
        email,
        verified: true
      });
    } catch (error) {
      console.error('验证失败:', error);
      res.status(400).json({
        message: error.message || '验证失败',
        verified: false
      });
    }
  }
);

// 获取队列统计信息（调试用）
router.get('/queue-stats', async (req, res) => {
  try {
    const stats = await queueManager.getStats();
    res.json({
      message: '队列统计信息',
      stats
    });
  } catch (error) {
    res.status(500).json({
      message: '获取统计信息失败',
      error: error.message
    });
  }
});

module.exports = router;
