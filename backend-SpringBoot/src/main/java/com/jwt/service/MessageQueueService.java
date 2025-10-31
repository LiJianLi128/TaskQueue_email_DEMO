package com.jwt.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.function.Consumer;

@Slf4j
@Service
public class MessageQueueService {

    private final BlockingQueue<Message> queue = new LinkedBlockingQueue<>();
    private final Map<String, Consumer<Map<String, Object>>> handlers = new HashMap<>();
    private volatile boolean running = false;
    private Thread workerThread;

    /**
     * 注册消息处理器
     */
    public void registerHandler(String messageType, Consumer<Map<String, Object>> handler) {
        handlers.put(messageType, handler);
        log.info("注册处理器: {}", messageType);
    }

    /**
     * 入队消息
     */
    public boolean enqueue(String messageType, Map<String, Object> data) {
        try {
            Message message = new Message(messageType, data, System.currentTimeMillis());
            queue.put(message);
            log.info("消息入队成功: {}, 队列大小: {}", messageType, queue.size());
            return true;
        } catch (InterruptedException e) {
            log.error("消息入队失败: {}", e.getMessage());
            Thread.currentThread().interrupt();
            return false;
        }
    }

    /**
     * 启动队列处理
     */
    public void start() {
        if (!running) {
            running = true;
            workerThread = new Thread(this::worker, "MessageQueue-Worker");
            workerThread.setDaemon(true);
            workerThread.start();
            log.info("消息队列已启动");
        }
    }

    /**
     * 停止队列处理
     */
    public void stop() {
        if (running) {
            running = false;
            if (workerThread != null) {
                workerThread.interrupt();
            }
            log.info("消息队列已停止");
        }
    }

    /**
     * 工作线程
     */
    private void worker() {
        log.info("消息队列工作线程启动");
        while (running) {
            try {
                Message message = queue.take();
                String messageType = message.getType();
                Map<String, Object> data = message.getData();

                Consumer<Map<String, Object>> handler = handlers.get(messageType);
                if (handler != null) {
                    log.info("处理消息: {}", messageType);
                    handler.accept(data);
                } else {
                    log.warn("未找到处理器: {}", messageType);
                }

            } catch (InterruptedException e) {
                if (running) {
                    log.error("消息处理中断: {}", e.getMessage());
                }
                Thread.currentThread().interrupt();
            } catch (Exception e) {
                log.error("消息处理异常: {}", e.getMessage(), e);
            }
        }
        log.info("消息队列工作线程停止");
    }

    /**
     * 获取队列大小
     */
    public int getQueueSize() {
        return queue.size();
    }

    /**
     * 消息对象
     */
    private static class Message {
        private final String type;
        private final Map<String, Object> data;
        private final long timestamp;

        public Message(String type, Map<String, Object> data, long timestamp) {
            this.type = type;
            this.data = data;
            this.timestamp = timestamp;
        }

        public String getType() {
            return type;
        }

        public Map<String, Object> getData() {
            return data;
        }

        public long getTimestamp() {
            return timestamp;
        }
    }
}
