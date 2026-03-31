#!/usr/bin/env python3
"""
快速测试脚本 - 使用用户提供的截图测试讲稿生成
"""

import sys
import os
import base64
from pathlib import Path

# 检查dashscope是否已安装
try:
    from dashscope import MultiModalConversation
    import dashscope
except ImportError:
    print("正在等待dashscope安装...")
    print("请稍候...")
    sys.exit(1)

# API配置
API_KEY = "sk-965ca889fd10412d8f76ab0fe72b1b4f"
dashscope.api_key = API_KEY

# 读取Prompt
with open("Prompt1.0", "r", encoding="utf-8") as f:
    PROMPT = f.read()

def encode_image(image_path):
    """将图片编码为base64"""
    with open(image_path, 'rb') as f:
        image_data = base64.b64encode(f.read()).decode('utf-8')
    return f"data:image/png;base64,{image_data}"

def generate_script(image_path, page_type=""):
    """生成讲稿"""
    print(f"\n{'='*60}")
    print(f"正在处理: {image_path}")
    print(f"页面类型: {page_type}")
    print(f"{'='*60}")

    # 编码图片
    image_url = encode_image(image_path)

    # 构建消息
    messages = [
        {
            "role": "user",
            "content": [
                {"image": image_url},
                {"text": PROMPT}
            ]
        }
    ]

    # 调用API
    try:
        response = MultiModalConversation.call(
            model="qwen-vl-max",
            messages=messages,
            max_length=2000
        )

        if response.status_code == 200:
            script = response.output.choices[0].message.content
            usage = response.usage

            print(f"\n✓ 生成成功")
            print(f"Token使用: {usage.total_tokens} (输入:{usage.input_tokens}, 输出:{usage.output_tokens})")
            print(f"\n生成的讲稿:")
            print("-" * 60)
            print(script)
            print("-" * 60)

            # 统计字数
            word_count = len(script)
            print(f"\n字数: {word_count} 字")

            if word_count > 200:
                print(f"⚠️  超过200字限制")
            else:
                print(f"✓ 字数符合要求")

            return script, usage
        else:
            print(f"✗ API错误: {response.code} - {response.message}")
            return None, None

    except Exception as e:
        print(f"✗ 调用失败: {e}")
        return None, None

if __name__ == "__main__":
    print("=== PPT讲稿生成测试 ===")
    print(f"Prompt版本: 1.0")
    print(f"模型: qwen-vl-max")

    # 测试图片列表（用户提供的4张截图）
    test_images = [
        ("test_images/image1.png", "总体架构页"),
        ("test_images/image2.png", "文进介绍页"),
        ("test_images/image3.png", "普通办公用户应用集市（Before/After）"),
        ("test_images/image4.png", "AI赋能办公效率提升（Before/After）")
    ]

    results = []

    for image_path, page_type in test_images:
        if os.path.exists(image_path):
            script, usage = generate_script(image_path, page_type)
            if script:
                results.append({
                    "image": image_path,
                    "type": page_type,
                    "script": script,
                    "usage": usage
                })
        else:
            print(f"\n⚠️  图片不存在: {image_path}")

    # 汇总结果
    print(f"\n\n{'='*60}")
    print("测试汇总")
    print(f"{'='*60}")
    print(f"测试图片数: {len(test_images)}")
    print(f"成功生成: {len(results)}")
    print(f"失败: {len(test_images) - len(results)}")

    if results:
        total_tokens = sum(r["usage"].total_tokens for r in results)
        print(f"总Token使用: {total_tokens}")

        print(f"\n各页面字数:")
        for r in results:
            word_count = len(r["script"])
            status = "✓" if word_count <= 200 else "⚠️"
            print(f"  {status} {r['type']}: {word_count}字")
