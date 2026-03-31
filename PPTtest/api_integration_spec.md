# 阿里云百炼平台 API 接入规范

## 1. API 基本信息

### 平台信息
- **平台**: 阿里云百炼 (Alibaba Cloud Bailian)
- **控制台**: https://bailian.console.aliyun.com/
- **区域**: cn-beijing (华北2-北京)
- **API Key**: sk-965ca889fd10412d8f76ab0fe72b1b4f

### 模型信息
- **目标模型**: qwen-vl (通义千问视觉理解模型)
- **能力**: 图像理解、视觉问答、OCR、图文混合理解
- **适用场景**: PPT/PDF/Word文档页面理解与讲稿生成

## 2. API 接入协议

### 2.1 认证方式
- **认证类型**: API Key 认证
- **Header 格式**: `Authorization: Bearer {API_KEY}`
- **安全要求**:
  - API Key 必须存储在环境变量或配置文件中
  - 不得在代码中硬编码
  - 不得提交到版本控制系统

### 2.2 API 端点
根据阿里云百炼平台规范，API端点格式为：
```
https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation
```

### 2.3 请求格式

#### HTTP 方法
```
POST
```

#### 请求头
```
Content-Type: application/json
Authorization: Bearer {API_KEY}
X-DashScope-SSE: enable  # 可选，启用流式输出
```

#### 请求体结构
```json
{
  "model": "qwen-vl-max",
  "input": {
    "messages": [
      {
        "role": "user",
        "content": [
          {
            "image": "图片URL或base64编码"
          },
          {
            "text": "prompt文本"
          }
        ]
      }
    ]
  },
  "parameters": {
    "max_tokens": 2000,
    "temperature": 0.7,
    "top_p": 0.8
  }
}
```

### 2.4 响应格式

#### 成功响应
```json
{
  "output": {
    "choices": [
      {
        "message": {
          "role": "assistant",
          "content": "生成的讲稿内容"
        },
        "finish_reason": "stop"
      }
    ]
  },
  "usage": {
    "input_tokens": 100,
    "output_tokens": 200,
    "total_tokens": 300
  },
  "request_id": "xxx-xxx-xxx"
}
```

#### 错误响应
```json
{
  "code": "InvalidApiKey",
  "message": "Invalid API-key provided.",
  "request_id": "xxx-xxx-xxx"
}
```

## 3. 图片处理规范

### 3.1 图片输入方式

支持两种方式：

**方式1: 本地图片 (base64编码)**
```python
import base64

with open("image.png", "rb") as f:
    image_base64 = base64.b64encode(f.read()).decode('utf-8')
    image_url = f"data:image/png;base64,{image_base64}"
```

**方式2: 在线图片URL**
```python
image_url = "https://example.com/image.png"
```

### 3.2 图片要求
- **格式**: PNG, JPG, JPEG, BMP, GIF
- **大小**: 建议 < 10MB
- **分辨率**: 建议 1920x1080 以内
- **DPI**: 建议 200 DPI (文档转图片时)

## 4. 调用限制

### 4.1 频率限制
- **QPM (每分钟请求数)**: 根据账户等级而定
- **QPD (每天请求数)**: 根据账户等级而定
- **并发数**: 建议 ≤ 5

### 4.2 超时设置
- **连接超时**: 10秒
- **读取超时**: 60秒
- **总超时**: 120秒

### 4.3 重试策略
- **重试次数**: 最多3次
- **重试间隔**: 指数退避 (1s, 2s, 4s)
- **可重试错误**:
  - 网络超时
  - 5xx 服务器错误
  - 429 频率限制

## 5. 错误处理

### 5.1 常见错误码

| 错误码 | 说明 | 处理方式 |
|--------|------|----------|
| InvalidApiKey | API Key 无效 | 检查 API Key 是否正确 |
| InvalidParameter | 参数错误 | 检查请求参数格式 |
| RequestLimitExceeded | 超过频率限制 | 等待后重试 |
| InternalError | 服务器内部错误 | 重试或联系技术支持 |
| ImageTooLarge | 图片过大 | 压缩图片后重试 |
| InvalidImage | 图片格式错误 | 检查图片格式 |

### 5.2 错误处理流程
```
1. 捕获异常
2. 记录错误日志 (request_id, 错误码, 错误信息)
3. 判断是否可重试
4. 如果可重试，执行重试策略
5. 如果不可重试或重试失败，返回错误信息
```

## 6. 日志记录规范

### 6.1 必须记录的信息
- 请求时间
- 请求ID (request_id)
- 图片路径/名称
- Prompt版本
- 响应时间
- Token使用量
- 是否成功
- 错误信息 (如果失败)

### 6.2 日志格式
```json
{
  "timestamp": "2026-03-27T14:30:00Z",
  "request_id": "xxx-xxx-xxx",
  "image_path": "images/pdf/page_001.png",
  "prompt_version": "1.0",
  "response_time_ms": 1234,
  "tokens": {
    "input": 100,
    "output": 200,
    "total": 300
  },
  "success": true,
  "error": null
}
```

## 7. 测试环境配置

### 7.1 环境变量
```bash
# .env 文件
DASHSCOPE_API_KEY=sk-965ca889fd10412d8f76ab0fe72b1b4f
DASHSCOPE_API_URL=https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation
MODEL_NAME=qwen-vl-max
```

### 7.2 依赖安装
```bash
pip install dashscope requests python-dotenv
```

## 8. 安全注意事项

### 8.1 API Key 安全
- ✅ 使用环境变量或配置文件存储
- ✅ 添加到 .gitignore
- ✅ 定期轮换 API Key
- ❌ 不要硬编码在代码中
- ❌ 不要提交到版本控制
- ❌ 不要在日志中明文记录

### 8.2 数据安全
- 测试文档可能包含敏感信息，注意保护
- 生成的讲稿可能包含企业内部信息，注意存储安全
- 不要将测试数据上传到公共平台

## 9. 性能优化建议

### 9.1 图片优化
- 使用合适的DPI (200 DPI 足够)
- 压缩图片大小 (< 2MB 为佳)
- 批量处理时使用异步调用

### 9.2 并发控制
- 使用线程池或进程池
- 控制并发数 (建议 3-5)
- 实现请求队列

### 9.3 缓存策略
- 缓存已生成的讲稿
- 使用文件名+Prompt版本作为缓存key
- 避免重复调用相同内容

## 10. 参考文档

- 阿里云百炼平台文档: https://help.aliyun.com/zh/model-studio/
- 通义千问API文档: https://help.aliyun.com/zh/dashscope/
- DashScope SDK文档: https://github.com/aliyun/dashscope-sdk-python
