// 邮件模板
class EmailTemplates {
  // 验证码邮件模板
  static verificationCode(code, expiresIn = 5) {
    return {
      subject: '【验证码】邮箱验证',
      html: `
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
            <h2 style="color: #2E86C1; text-align: center;">邮箱验证码</h2>
            <p>您好，</p>
            <p>您正在进行邮箱验证，您的验证码是：</p>
            <div style="text-align: center; margin: 30px 0;">
              <span style="display: inline-block; padding: 15px 30px; font-size: 32px; font-weight: bold; color: #fff; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; letter-spacing: 8px;">
                ${code}
              </span>
            </div>
            <p style="color: #e74c3c; font-weight: bold;">验证码有效期为 ${expiresIn} 分钟，请尽快使用。</p>
            <p style="color: #7f8c8d; font-size: 14px;">如果这不是您的操作，请忽略此邮件。</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="color: #95a5a6; font-size: 12px; text-align: center;">
              此邮件由系统自动发送，请勿回复。
            </p>
          </div>
        </body>
        </html>
      `
    };
  }

  // 注册成功邮件模板
  static registrationSuccess(username) {
    return {
      subject: '【欢迎】注册成功',
      html: `
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
            <h2 style="color: #27ae60; text-align: center;">🎉 注册成功</h2>
            <p>尊敬的 <strong>${username}</strong>，</p>
            <p>恭喜您成功注册！感谢您的加入。</p>
            <p>现在您可以使用注册的邮箱登录系统了。</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="color: #95a5a6; font-size: 12px; text-align: center;">
              此邮件由系统自动发送，请勿回复。
            </p>
          </div>
        </body>
        </html>
      `
    };
  }
}

module.exports = EmailTemplates;
