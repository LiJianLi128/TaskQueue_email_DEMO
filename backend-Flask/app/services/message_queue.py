"""
消息队列服务 - 串行化执行任务
支持多种消息类型的统一入队和处理
"""
import json
import threading
import time
import queue
from queue import Queue
from typing import Dict, Any, Callable
import logging

logger = logging.getLogger(__name__)


class MessageQueue:
    """消息队列管理器 - 单例模式"""
    _instance = None
    _lock = threading.Lock()
    
    """实现单例模式"""
    def __new__(cls):
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:
                    cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self):
        if not hasattr(self, 'initialized'):
            self.queue = Queue()
            self.handlers: Dict[str, Callable] = {}
            self.worker_thread = None
            self.is_running = False
            self.initialized = True
            logger.info("消息队列初始化完成")
    
    def register_handler(self, message_type: str, handler: Callable):
        """
        注册消息处理器
        
        Args:
            message_type: 消息类型（如 'email', 'sms'）
            handler: 处理函数
        """
        self.handlers[message_type] = handler
        logger.info(f"注册处理器: {message_type}")
    
    def enqueue(self, message_type: str, data: Dict[str, Any]) -> bool:
        """
        统一入队方法
        
        Args:
            message_type: 消息类型
            data: 消息数据
            
        Returns:
            bool: 入队是否成功
        """
        try:
            message = {
                'type': message_type,
                'data': data,
                'timestamp': time.time()
            }
            self.queue.put(message)
            logger.info(f"消息入队成功: {message_type}, 队列大小: {self.queue.qsize()}")
            return True
        except Exception as e:
            logger.error(f"消息入队失败: {str(e)}")
            return False
    
    def _worker(self):
        """工作线程 - 串行处理队列中的任务"""
        logger.info("消息队列工作线程启动")
        while self.is_running:
            try:
                # 获取消息（阻塞，超时1秒）
                message = self.queue.get(timeout=1)
                message_type = message.get('type')
                data = message.get('data')
                
                # 查找并执行处理器
                handler = self.handlers.get(message_type)
                if handler:
                    logger.info(f"处理消息: {message_type}")
                    handler(data)
                else:
                    logger.warning(f"未找到处理器: {message_type}")
                
                self.queue.task_done()
                
            except queue.Empty:
                # 队列为空，继续等待
                continue
            except Exception as e:
                if self.is_running:  # 只在运行时记录错误
                    logger.error(f"消息处理异常: {str(e)}")
        
        logger.info("消息队列工作线程停止")
    
    def start(self):
        """启动队列处理"""
        if not self.is_running:
            self.is_running = True
            self.worker_thread = threading.Thread(target=self._worker, daemon=True)
            self.worker_thread.start()
            logger.info("消息队列已启动")
    
    def stop(self):
        """停止队列处理"""
        if self.is_running:
            self.is_running = False
            if self.worker_thread:
                self.worker_thread.join(timeout=5)
            logger.info("消息队列已停止")
    
    def get_queue_size(self) -> int:
        """获取队列大小"""
        return self.queue.qsize()


# 全局消息队列实例（单例模式，避免重复实例化）
message_queue = MessageQueue()
