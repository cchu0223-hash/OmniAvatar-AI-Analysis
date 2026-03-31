#!/usr/bin/env python3
"""
直接使用HTTP请求调用通义千问VL API
不依赖dashscope库
"""

import sys
import json
import base64
import requests

# API配置
API_KEY = "sk-965ca889fd10412d8f76ab0fe72b1b4f"
API_URL = "https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation"

# 读取Prompt
with open("Prompt1.0", "r", encoding="utf-8") as f:
    PROMPT = f.read()

def encode_image(image_path):
    """将图片编码为base64"""
    with open(image_path, 'rb') as f:
        image_data = base64.b64encode(f.read()).decode('utf-8')

    # 判断图片格式
    if image_path.lower().endswith('.png'):
        mime_type = 'image/png'
    elif image_path.lower().endswith(('.jpg', '.jpeg')):
        mime_type = 'image/jpeg'
    else:
        mime_type = 'image/png'

    return f"data:{mime_type};base64,{image_data}"

def generate_script(image_path, page_type=""):
    """生成讲稿"""
    print(f"\n{'='*60}")
    print(f"正在处理: {os.path.basename(image_path)}")
    print(f"页面类型: {page_type}")
    print(f"{'='*60}")

    # 编码图片
    try:
        image_url = encode_image(image_path)
    except Exception as e:
        print(f"✗ 图片编码失败: {e}")
        return None, None

    # 构建请求
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": "qwen-vl-max",
        "input": {
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {"image": image_url},
                        {"text": PROMPT}
                    ]
                }
            ]
        },
        "parameters": {
            "max_tokens": 2000
        }
    }

    # 调用API
    try:
        print("正在调用API...")
        response = requests.post(API_URL, headers=headers, json=payload, timeout=60)

        if response.status_code == 200:
            result = response.json()
            script = result['output']['choices'][0]['message']['content']
            usage = result['usage']

            print(f"\n✓ 生成成功")
            print(f"Token使用: {usage['total_tokens']} (输入:{usage['input_tokens']}, 输出:{usage['output_tokens']})")
            print(f"\n生成的讲稿:")
            print("-" * 60)
            print(script)
            print("-" * 60)

            # 统计字数
            word_count = len(script)
            print(f"\n字数: {word_count} 字")

            if word_count > 200:
                print(f"⚠️  超过200字限制 (超出{word_count-200}字)")
            else:
                print(f"✓ 字数符合要求")

            return script, usage
        else:
            print(f"✗ API错误: {response.status_code}")
            print(f"响应: {response.text}")
            return None, None

    except Exception as e:
        print(f"✗ 调用失败: {e}")
        return None, None

if __name__ == "__main__":
    import os

    print("=== PPT讲稿生成测试 ===")
    print(f"Prompt版本: 1.0")
    print(f"模型: qwen-vl-max")
    print(f"API: 阿里云百炼平台")

    # 获取用户上传的图片
    # 图片应该在当前对话中，我们需要保存它们

    # 如果有命令行参数，使用指定的图片
    if len(sys.argv) > 1:
        image_path = sys.argv[1]
        page_type = sys.argv[2] if len(sys.argv) > 2 else "未知"

        if os.path.exists(image_path):
            script, usage = generate_script(image_path, page_type)
        else:
            print(f"错误: 图片不存在: {image_path}")
    else:
        print("\n用法: python3 test_with_http.py <图片路径> [页面类型]")
        print("示例: python3 test_with_http.py image1.png '总体架构页'")
