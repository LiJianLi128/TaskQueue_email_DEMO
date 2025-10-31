"""
通知任务处理器
定义各种消息类型的处理逻辑
"""
import logging
from app.services.email_service import EmailService
from app.services.sms_service import SMSService

logger = logging.getLogger(__name__)


def create_email_handler(email_service: EmailService):
    """创建邮件处理器"""
    def handle_email(data: dict):
        """
        处理邮件发送任务
        
        Args:
            data: {
                'to': 收件人邮箱,
                'subject': 邮件主题,
                'body': 邮件内容,
                'html': 是否HTML格式（可选）
            }
        """
        try:
            to_email = data.get('to')
            subject = data.get('subject')
            body = data.get('body')
            html = data.get('html', True)
            
            success = email_service.send_email(to_email, subject, body, html)
            if success:
                logger.info(f"邮件任务执行成功: {to_email}")
            else:
                logger.error(f"邮件任务执行失败: {to_email}")
                
        except Exception as e:
            logger.error(f"邮件任务异常: {str(e)}")
    
    return handle_email


def create_verification_email_handler(email_service: EmailService):
    """创建验证码邮件处理器"""
    def handle_verification_email(data: dict):
        """
        处理验证码邮件发送任务
        
        Args:
            data: {
                'to': 收件人邮箱,
                'code': 验证码,
                'expire_minutes': 过期时间（分钟）
            }
        """
        try:
            to_email = data.get('to')
            code = data.get('code')
            expire_minutes = data.get('expire_minutes', 5)
            
            success = email_service.send_verification_code(to_email, code, expire_minutes)
            if success:
                logger.info(f"验证码邮件任务执行成功: {to_email}")
            else:
                logger.error(f"验证码邮件任务执行失败: {to_email}")
                
        except Exception as e:
            logger.error(f"验证码邮件任务异常: {str(e)}")
    
    return handle_verification_email


def create_welcome_email_handler(email_service: EmailService):
    """创建欢迎邮件处理器"""
    def handle_welcome_email(data: dict):
        """
        处理欢迎邮件发送任务
        
        Args:
            data: {
                'to': 收件人邮箱,
                'username': 用户名
            }
        """
        try:
            to_email = data.get('to')
            username = data.get('username')
            
            success = email_service.send_welcome_email(to_email, username)
            if success:
                logger.info(f"欢迎邮件任务执行成功: {to_email}")
            else:
                logger.error(f"欢迎邮件任务执行失败: {to_email}")
                
        except Exception as e:
            logger.error(f"欢迎邮件任务异常: {str(e)}")
    
    return handle_welcome_email


def create_sms_handler(sms_service: SMSService):
    """创建短信处理器"""
    def handle_sms(data: dict):
        """
        处理短信发送任务
        
        Args:
            data: {
                'phone': 手机号,
                'content': 短信内容
            }
        """
        try:
            phone = data.get('phone')
            content = data.get('content')
            
            success = sms_service.send_sms(phone, content)
            if success:
                logger.info(f"短信任务执行成功: {phone}")
            else:
                logger.error(f"短信任务执行失败: {phone}")
                
        except Exception as e:
            logger.error(f"短信任务异常: {str(e)}")
    
    return handle_sms


def register_notification_handlers(message_queue, email_service, sms_service):
    """
    注册所有通知处理器
    
    Args:
        message_queue: 消息队列实例
        email_service: 邮件服务实例
        sms_service: 短信服务实例
    """
    # 注册邮件相关处理器
    message_queue.register_handler('email', create_email_handler(email_service))
    message_queue.register_handler('verification_email', create_verification_email_handler(email_service))
    message_queue.register_handler('welcome_email', create_welcome_email_handler(email_service))
    
    # 注册短信相关处理器
    message_queue.register_handler('sms', create_sms_handler(sms_service))
    
    logger.info("所有通知处理器注册完成")
