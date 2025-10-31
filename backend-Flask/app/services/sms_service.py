"""
短信发送服务（预留接口）
后续可接入阿里云、腾讯云等短信服务商
"""
import logging
from typing import Optional

logger = logging.getLogger(__name__)


class SMSService:
    """短信发送服务"""
    
    def __init__(self, config):
        """
        初始化短信服务
        
        Args:
            config: Flask配置对象
        """
        self.access_key = config.get('SMS_ACCESS_KEY')
        self.access_secret = config.get('SMS_ACCESS_SECRET')
        self.sign_name = config.get('SMS_SIGN_NAME')
        self.template_code = config.get('SMS_TEMPLATE_CODE')
        logger.info("短信服务初始化完成（预留接口）")
    
    def send_sms(self, phone: str, content: str) -> bool:
        """
        发送短信
        
        Args:
            phone: 手机号
            content: 短信内容
            
        Returns:
            bool: 发送是否成功
        """
        # TODO: 接入实际短信服务商API
        logger.info(f"短信发送（模拟）: {phone}, 内容: {content}")
        return True
    
    def send_verification_code(self, phone: str, code: str) -> bool:
        """
        发送验证码短信
        
        Args:
            phone: 手机号
            code: 验证码
            
        Returns:
            bool: 发送是否成功
        """
        content = f"您的验证码是：{code}，5分钟内有效。"
        return self.send_sms(phone, content)
