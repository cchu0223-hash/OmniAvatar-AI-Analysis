#!/bin/bash
# 使用curl直接调用通义千问VL API
# 不依赖任何Python库

set -e

if [ $# -lt 1 ]; then
    echo "用法: ./call_api.sh <图片路径> [页面类型]"
    echo "示例: ./call_api.sh image1.png '总体架构页'"
    exit 1
fi

IMAGE_PATH="$1"
PAGE_TYPE="${2:-未知}"
API_KEY="sk-965ca889fd10412d8f76ab0fe72b1b4f"
API_URL="https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation"

# 读取Prompt
PROMPT=$(cat Prompt1.0)

# 检查图片文件
if [ ! -f "$IMAGE_PATH" ]; then
    echo "错误: 图片��件不存在: $IMAGE_PATH"
    exit 1
fi

# 图片转base64
echo "正在编码图片..."
IMAGE_B64=$(base64 -i "$IMAGE_PATH")
IMAGE_MIME="image/png"

# 构建JSON请求体 (Python处理JSON转义更可靠)
echo "正在构建请求..."

RESPONSE=$(python3 - <<PYEOF
import json
import urllib.request
import urllib.error

api_key = "$API_KEY"
image_b64 = "$IMAGE_B64"
prompt = """$PROMPT"""
page_type = "$PAGE_TYPE"
api_url = "$API_URL"

payload = {
    "model": "qwen-vl-max",
    "input": {
        "messages": [{
            "role": "user",
            "content": [
                {"image": f"data:image/png;base64,{image_b64}"},
                {"text": prompt}
            ]
        }]
    },
    "parameters": {"max_tokens": 2000}
}

req = urllib.request.Request(
    api_url,
    data=json.dumps(payload).encode('utf-8'),
    headers={
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    },
    method="POST"
)

try:
    with urllib.request.urlopen(req, timeout=60) as response:
        result = json.loads(response.read().decode('utf-8'))
        script = result['output']['choices'][0]['message']['content']
        usage = result['usage']
        print(f"TOKENS:{usage['total_tokens']}")
        print(f"SCRIPT_START")
        print(script)
        print(f"SCRIPT_END")
except urllib.error.HTTPError as e:
    print(f"ERROR:{e.code} {e.read().decode()}")
except Exception as e:
    print(f"ERROR:{e}")
PYEOF
)

echo ""
echo "=== 测试结果 ==="
echo "页面类型: $PAGE_TYPE"
echo ""
echo "$RESPONSE"

# 字数统计
SCRIPT=$(echo "$RESPONSE" | sed -n '/SCRIPT_START/,/SCRIPT_END/p' | grep -v "SCRIPT_START\|SCRIPT_END")
WORD_COUNT=$(echo "$SCRIPT" | wc -m | tr -d ' ')
echo ""
echo "字数: $WORD_COUNT 字"
if [ "$WORD_COUNT" -gt 200 ]; then
    echo "⚠️  超过200字限制"
else
    echo "✓ 字数符合要求"
fi
