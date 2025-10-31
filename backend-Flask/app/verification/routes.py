"""
验证码相关路由
"""
from flask import request, jsonify, current_app
from . import verification_bp
from app import redis_client
from app.services.message_queue import message_queue
import random
import string
import logging

logger = logging.getLogger(__name__)


def generate_verification_code(length: int = 6) -> str:
    """生成验证码"""
    return ''.join(random.choices(string.digits, k=length))


@verification_bp.route('/send-code', methods=['POST'])
def send_verification_code():
    """
    发送验证码
    
    请求体:
    {
        "email": "user@example.com",
        "type": "register"  # register/login/reset_password
    }
    """
    try:
        data = request.get_json()
        email = data.get('email')
        code_type = data.get('type', 'register')
        
        if not email:
            return jsonify({'error': '邮箱不能为空'}), 400
        
        # 生成验证码
        code_length = current_app.config.get('VERIFICATION_CODE_LENGTH', 6)
        code = generate_verification_code(code_length)
        
        # 存储到Redis（带过期时间）
        expire_seconds = current_app.config.get('VERIFICATION_CODE_EXPIRE', 300)
        redis_key = f'verification_code:{code_type}:{email}'
        redis_client.setex(redis_key, expire_seconds, code)
        
        logger.info(f"验证码已生成: {email}, 类型: {code_type}, 验证码: {code}")
        
        # 将邮件发送任务加入队列
        message_queue.enqueue('verification_email', {
            'to': email,
            'code': code,
            'expire_minutes': expire_seconds // 60
        })
        
        return jsonify({
            'message': '验证码已发送，请查收邮件',
            'expire_seconds': expire_seconds
        }), 200
        
    except Exception as e:
        logger.error(f"发送验证码失败: {str(e)}")
        return jsonify({'error': '发送验证码失败'}), 500


@verification_bp.route('/verify-code', methods=['POST'])
def verify_code():
    """
    验证验证码
    
    请求体:
    {
        "email": "user@example.com",
        "code": "123456",
        "type": "register"
    }
    """
    try:
        data = request.get_json()
        email = data.get('email')
        code = data.get('code')
        code_type = data.get('type', 'register')
        
        if not email or not code:
            return jsonify({'error': '邮箱和验证码不能为空'}), 400
        
        # 从Redis获取验证码
        redis_key = f'verification_code:{code_type}:{email}'
        stored_code = redis_client.get(redis_key)
        
        if not stored_code:
            return jsonify({'error': '验证码已过期或不存在'}), 400
        
        # 验证码比对
        if stored_code.decode('utf-8') != code:
            return jsonify({'error': '验证码错误'}), 400
        
        # 验证成功，删除验证码
        redis_client.delete(redis_key)
        
        logger.info(f"验证码验证成功: {email}, 类型: {code_type}")
        
        return jsonify({'message': '验证码验证成功'}), 200
        
    except Exception as e:
        logger.error(f"验证验证码失败: {str(e)}")
        return jsonify({'error': '验证失败'}), 500


@verification_bp.route('/queue-status', methods=['GET'])
def get_queue_status():
    """获取队列状态（用于调试）"""
    try:
        queue_size = message_queue.get_queue_size()
        return jsonify({
            'queue_size': queue_size,
            'is_running': message_queue.is_running
        }), 200
    except Exception as e:
        logger.error(f"获取队列状态失败: {str(e)}")
        return jsonify({'error': '获取队列状态失败'}), 500
