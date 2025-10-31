"""
邮件发送服务
支持验证码邮件、通知邮件等多种类型
"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.header import Header
import logging
from typing import Optional

logger = logging.getLogger(__name__)


class EmailService:
    """邮件发送服务"""
    
    def __init__(self, config):
        """
        初始化邮件服务
        
        Args:
            config: Flask配置对象
        """
        self.smtp_server = config.get('MAIL_SERVER', 'smtp.gmail.com')
        self.smtp_port = config.get('MAIL_PORT', 587)
        self.use_tls = config.get('MAIL_USE_TLS', True)
        self.use_ssl = config.get('MAIL_USE_SSL', False)
        self.username = config.get('MAIL_USERNAME')
        self.password = config.get('MAIL_PASSWORD')
        self.default_sender = config.get('MAIL_DEFAULT_SENDER', self.username)
        logger.info(f"邮件服务初始化完成: {self.smtp_server}:{self.smtp_port} (SSL: {self.use_ssl})")
    
    def send_email(self, to_email: str, subject: str, body: str, 
                   html: bool = True, sender: Optional[str] = None) -> bool:
        """
        发送邮件
        
        Args:
            to_email: 收件人邮箱
            subject: 邮件主题
            body: 邮件内容
            html: 是否为HTML格式
            sender: 发件人（可选）
            
        Returns:
            bool: 发送是否成功
        """
        try:
            # 创建邮件对象
            message = MIMEMultipart()
            message['From'] = sender or self.default_sender
            message['To'] = to_email
            message['Subject'] = Header(subject, 'utf-8')
            
            # 添加邮件内容
            content_type = 'html' if html else 'plain'
            message.attach(MIMEText(body, content_type, 'utf-8'))
            
            # 连接SMTP服务器并发送
            logger.info(f"连接SMTP服务器: {self.smtp_server}:{self.smtp_port}")
            
            if self.use_ssl:
                # 使用SSL连接（如163邮箱）
                server = smtplib.SMTP_SSL(self.smtp_server, self.smtp_port)
            else:
                # 使用TLS连接（如Gmail）
                server = smtplib.SMTP(self.smtp_server, self.smtp_port)
                if self.use_tls:
                    server.starttls()
            
            server.login(self.username, self.password)
            server.sendmail(self.default_sender, to_email, message.as_string())
            server.quit()
            
            logger.info(f"邮件发送成功: {to_email}")
            return True
            
        except Exception as e:
            logger.error(f"邮件发送失败: {to_email}, 错误: {str(e)}")
            return False
    
    def send_verification_code(self, to_email: str, code: str, 
                               expire_minutes: int = 5) -> bool:
        """
        发送验证码邮件
        
        Args:
            to_email: 收件人邮箱
            code: 验证码
            expire_minutes: 过期时间（分钟）
            
        Returns:
            bool: 发送是否成功
        """
        subject = "邮箱验证码"
        body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <h2 style="color: #2E86C1; text-align: center;">邮箱验证码</h2>
                <p style="font-size: 16px; color: #333;">您好，</p>
                <p style="font-size: 16px; color: #333;">您的验证码是：</p>
                <div style="text-align: center; margin: 30px 0;">
                    <span style="font-size: 32px; font-weight: bold; color: #2E86C1; letter-spacing: 5px; padding: 15px 30px; background-color: #f0f8ff; border-radius: 5px; display: inline-block;">
                        {code}
                    </span>
                </div>
                <p style="font-size: 14px; color: #666;">
                    验证码有效期为 <strong>{expire_minutes} 分钟</strong>，请尽快使用。
                </p>
                <p style="font-size: 14px; color: #666;">
                    如果这不是您的操作，请忽略此邮件。
                </p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                <p style="font-size: 12px; color: #999; text-align: center;">
                    这是一封自动发送的邮件，请勿回复。
                </p>
            </div>
        </body>
        </html>
        """
        return self.send_email(to_email, subject, body, html=True)
    
    def send_welcome_email(self, to_email: str, username: str) -> bool:
        """
        发送欢迎邮件
        
        Args:
            to_email: 收件人邮箱
            username: 用户名
            
        Returns:
            bool: 发送是否成功
        """
        subject = "欢迎注册"
        body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <h2 style="color: #27AE60; text-align: center;">🎉 欢迎加入！</h2>
                <p style="font-size: 16px; color: #333;">亲爱的 <strong>{username}</strong>，</p>
                <p style="font-size: 16px; color: #333;">
                    恭喜您成功注册！感谢您的加入。
                </p>
                <p style="font-size: 16px; color: #333;">
                    现在您可以开始使用我们的服务了。
                </p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                <p style="font-size: 12px; color: #999; text-align: center;">
                    这是一封自动发送的邮件，请勿回复。
                </p>
            </div>
        </body>
        </html>
        """
        return self.send_email(to_email, subject, body, html=True)
