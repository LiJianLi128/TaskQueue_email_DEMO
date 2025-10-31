# Flask JWT SQLAlchemy 认证服务

一个使用Flask、JWT、SQLAlchemy和Redis构建的用户认证后端服务。

## 功能特性

- ✅ 用户注册和登录
- ✅ JWT令牌认证和自动刷新
- ✅ Redis缓存支持（令牌和用户信息）
- ✅ MySQL数据库集成
- ✅ 完整的RESTful API接口
- ✅ 跨域请求支持（CORS）
- ✅ 密码加密存储（bcrypt）
- ✅ 邮件验证码发送和验证
- ✅ 异步消息队列（支持邮件/短信）

## 技术架构

### 核心组件
- **Web框架**: Flask 
- **ORM**: Flask-SQLAlchemy 
- **认证**: Flask-JWT-Extended 
- **缓存**: Redis 
- **数据库驱动**: PyMySQL 
- **密码加密**: bcrypt (flask-bcrypt 1.0.1)

### 项目结构
```
app/
├── __init__.py          # 应用初始化
├── auth/                # 认证模块
│   ├── __init__.py
│   └── routes.py       # 认证路由
├── verification/        # 验证码模块
│   ├── __init__.py
│   └── routes.py       # 验证码路由
├── services/            # 服务层
│   ├── message_queue.py # 消息队列
│   ├── email_service.py # 邮件服务
│   └── sms_service.py   # 短信服务（预留）
├── tasks/               # 任务处理
│   └── notification_tasks.py
├── models.py           # 数据模型
└── config.py           # 配置管理
```

## 安装和运行

### 1. 环境准备
```bash
# 安装Python依赖
pip install -r requirements.txt

# 创建MySQL数据库(配置数据库连接后直接启动服务，可自动创建数据库/表)
mysql -u root -p
CREATE DATABASE jwt_auth_db;
```

### 2. 配置环境变量
在 `config.py` 中配置：
```python
# 数据库配置
MYSQL_USER = 'root'
MYSQL_PASSWORD = '123456'
MYSQL_HOST = 'localhost'
MYSQL_PORT = '3307'
MYSQL_DATABASE = 'jwt_auth_db'

# Redis配置
REDIS_URL = 'redis://:123456@localhost:6379/0'

# 邮件配置（Gmail）
MAIL_SERVER = 'smtp.gmail.com'
MAIL_PORT = 587
MAIL_USERNAME = 'your-email@gmail.com'
MAIL_PASSWORD = 'your-app-password'  # Gmail应用专用密码

# 验证码配置
VERIFICATION_CODE_EXPIRE = 300  # 5分钟
VERIFICATION_CODE_LENGTH = 6
```

### 3. 运行应用
```bash
# 开发模式
python run.py

# 或者使用Flask CLI
flask run --host=0.0.0.0 --port=8080
```

## API接口文档

### 认证接口

#### 用户注册
- **端点**: `POST /api/auth/register`
- **描述**: 创建新用户账户（支持验证码验证）
- **请求体**:
```json
{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "verification_code": "123456"  // 可选
}
```
- **响应**:
```json
{
    "message": "注册成功",
    "user": {
        "id": 1,
        "username": "testuser",
        "email": "test@example.com"
    }
}
```

#### 用户登录
- **端点**: `POST /api/auth/login`
- **描述**: 用户登录，获取JWT令牌
- **请求体**:
```json
{
    "username": "testuser",
    "password": "password123"
}
```
- **响应**:
```json
{
    "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "user": {
        "id": 1,
        "username": "testuser",
        "email": "test@example.com"
    }
}
```

#### 获取用户信息
- **端点**: `GET /api/auth/profile`
- **描述**: 获取当前登录用户信息
- **认证**: 需要Bearer Token
- **Headers**: `Authorization: Bearer <access_token>`
- **响应**:
```json
{
    "id": 1,
    "username": "testuser",
    "email": "test@example.com",
    "created_at": "2024-01-01T00:00:00"
}
```

#### 刷新令牌
- **端点**: `POST /api/auth/refresh`
- **描述**: 使用refresh_token获取新的access_token
- **认证**: 需要Refresh Token
- **Headers**: `Authorization: Bearer <refresh_token>`
- **响应**:
```json
{
    "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

#### 退出登录
- **端点**: `POST /api/auth/logout`
- **描述**: 用户退出，清除令牌缓存
- **认证**: 需要Bearer Token
- **Headers**: `Authorization: Bearer <access_token>`
- **响应**: `200 OK`

### 验证码接口

#### 发送验证码
- **端点**: `POST /api/verification/send-code`
- **请求体**:
```json
{
    "email": "test@example.com",
    "type": "register"  // register/login/reset_password
}
```
- **响应**:
```json
{
    "message": "验证码已发送，请查收邮件",
    "expire_seconds": 300
}
```

#### 验证验证码
- **端点**: `POST /api/verification/verify-code`
- **请求体**:
```json
{
    "email": "test@example.com",
    "code": "123456",
    "type": "register"
}
```
- **响应**:
```json
{
    "message": "验证码验证成功"
}
```

## 技术实现细节

### JWT令牌管理
- **Access Token**: 20秒有效期（测试），用于API访问
- **Refresh Token**: 7天有效期，用于令牌刷新
- **令牌存储**: Redis缓存，支持分布式部署

### 验证码系统
- **消息队列**: 单例模式，串行化处理任务
- **邮件服务**: 支持验证码邮件、欢迎邮件等
- **短信服务**: 预留接口，易于扩展
- **存储**: Redis存储验证码，自动过期

### 安全特性
- 密码使用Bcrypt加密存储
- JWT令牌包含用户ID和过期时间
- 支持令牌黑名单机制
- 验证码5分钟过期

### 缓存策略
- 用户信息缓存：减少数据库查询
- 令牌验证缓存：提高认证性能
- 验证码缓存：Redis自动过期

## 错误处理

### 常见HTTP状态码
- `200`: 请求成功
- `400`: 请求参数错误
- `401`: 未授权或令牌过期
- `404`: 资源不存在
- `500`: 服务器内部错误

### 错误响应格式
```json
{
    "error": "错误类型",
    "message": "详细的错误描述"
}
```

## 开发指南

### 添加新的API端点
1. 在`app/auth/routes.py`中添加新的路由函数
2. 使用适当的JWT装饰器进行认证控制
3. 添加错误处理和响应格式化

### 数据库迁移
```bash
# 进入Flask shell
flask shell

# 创建数据库表
from app import db
db.create_all()
```

### 测试API接口
```bash
# 运行测试脚本
python test_verification.py

# 或使用curl测试
# 发送验证码
curl -X POST http://localhost:8080/api/verification/send-code \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","type":"register"}'

# 注册（带验证码）
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123","verification_code":"123456"}'
```

## 部署说明

### 生产环境配置
- 设置强密钥：`SECRET_KEY`和`JWT_SECRET_KEY`
- 配置生产数据库连接
- 启用Redis持久化
- 设置适当的JWT过期时间

### 性能优化建议
- 使用Redis集群提高缓存性能
- 配置数据库连接池
- 启用Gzip压缩
- 使用Nginx反向代理

## 故障排除

### 常见问题
1. **数据库连接失败**: 检查数据库服务和连接字符串
2. **Redis连接失败**: 检查Redis服务是否运行
3. **JWT令牌无效**: 检查密钥配置和令牌格式
4. **跨域请求被阻止**: 检查CORS配置
5. **邮件发送失败**: 检查Gmail应用密码配置，需开启两步验证

## 扩展功能

### 添加新的消息类型
```python
# 1. 在 notification_tasks.py 中创建处理器
def create_custom_handler(email_service):
    def handle_custom(data):
        # 处理逻辑
        pass
    return handle_custom

# 2. 注册处理器
message_queue.register_handler('custom', create_custom_handler(email_service))

# 3. 使用
message_queue.enqueue('custom', {'data': 'value'})
```
