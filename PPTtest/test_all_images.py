#!/usr/bin/env python3
"""
完整测试脚本 - 测试所有图片（仅图片模式 + 图片+备注模式）
"""

import json
import base64
import urllib.request
import urllib.error
import time
from pathlib import Path

# API配置
API_KEY = "sk-965ca889fd10412d8f76ab0fe72b1b4f"
API_URL = "https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation"

# 读取Prompt
with open("Prompt1.2", "r", encoding="utf-8") as f:
    PROMPT = f.read()

# 读取测试备注
with open("test_notes.json", "r", encoding="utf-8") as f:
    NOTES = json.load(f)

def encode_image(image_path):
    """将图片编码为base64"""
    with open(image_path, 'rb') as f:
        image_data = base64.b64encode(f.read()).decode('utf-8')
    return f"data:image/png;base64,{image_data}"

def call_api(image_path, prompt_text):
    """调用API"""
    image_b64_url = encode_image(image_path)

    payload = {
        "model": "qwen-vl-max",
        "input": {
            "messages": [{
                "role": "user",
                "content": [
                    {"image": image_b64_url},
                    {"text": prompt_text}
                ]
            }]
        },
        "parameters": {"max_tokens": 2000}
    }

    req = urllib.request.Request(
        API_URL,
        data=json.dumps(payload).encode('utf-8'),
        headers={
            "Authorization": f"Bearer {API_KEY}",
            "Content-Type": "application/json"
        },
        method="POST"
    )

    try:
        with urllib.request.urlopen(req, timeout=60) as response:
            result = json.loads(response.read().decode('utf-8'))

            # 提取文本内容
            content = result['output']['choices'][0]['message']['content']
            if isinstance(content, list) and len(content) > 0:
                script = content[0].get('text', str(content))
            else:
                script = str(content)

            usage = result['usage']
            return script, usage, None
    except Exception as e:
        return None, None, str(e)

def test_image(image_path, page_num, with_notes=False):
    """测试单张图片"""
    image_name = Path(image_path).name

    print(f"\n{'='*70}")
    print(f"测试: 第{page_num}页 - {image_name}")
    print(f"模式: {'图片+备注' if with_notes else '仅图片'}")
    print(f"{'='*70}")

    # 构建prompt
    prompt_text = PROMPT
    if with_notes and image_name in NOTES:
        notes_text = NOTES[image_name]
        prompt_text = f"{PROMPT}\n\n【页面备注】\n{notes_text}"
        print(f"✓ 已加载备注信息（{len(notes_text)}字符）")

    # 调用API
    print("正在调用API...")
    script, usage, error = call_api(image_path, prompt_text)

    if error:
        print(f"✗ 调用失败: {error}")
        return None

    # 统计字数
    word_count = len(script)

    # 输出结果
    print(f"\n✓ 生成成功")
    print(f"Token使用: {usage['total_tokens']} (输入:{usage['input_tokens']}, 输出:{usage['output_tokens']})")
    print(f"字数: {word_count} 字")

    # 字数评估
    if word_count <= 180:
        print(f"✓ 字数符合要求")
        word_score = 15
    elif word_count <= 198:  # 超出10%
        print(f"⚠️  略超字数限制（超出{word_count-180}字）")
        word_score = 12
    elif word_count <= 216:  # 超出20%
        print(f"⚠️  超出字数限制（超出{word_count-180}字）")
        word_score = 9
    else:
        print(f"❌ 严重超出字数限制（超出{word_count-180}字）")
        word_score = 5

    print(f"\n生成的讲稿:")
    print("-" * 70)
    print(script)
    print("-" * 70)

    return {
        "page": page_num,
        "image": image_name,
        "mode": "图片+备注" if with_notes else "仅图片",
        "script": script,
        "word_count": word_count,
        "word_score": word_score,
        "usage": usage
    }

def main():
    print("="*70)
    print("PPT讲稿生成完整测试")
    print("="*70)
    print(f"Prompt版本: 1.1")
    print(f"模型: qwen-vl-max")
    print(f"测试图片数: 10张")
    print(f"测试模式: 仅图片 + 图片+备注")

    # 获取所有图片
    images = sorted(Path("test_images").glob("re-演讲PPT_*.png"))

    if not images:
        print("\n错误: 未找到测试图片")
        return

    print(f"找到 {len(images)} 张图片")

    # 测试结果
    results_no_notes = []
    results_with_notes = []

    # 第一轮：仅图片模式
    print(f"\n\n{'#'*70}")
    print("第一轮测试：仅图片模式")
    print(f"{'#'*70}")

    for i, image_path in enumerate(images, 1):
        result = test_image(str(image_path), i, with_notes=False)
        if result:
            results_no_notes.append(result)
        time.sleep(2)  # 避免频率限制

    # 第二轮：图片+备注模式
    print(f"\n\n{'#'*70}")
    print("第二轮测试：图片+备注模式")
    print(f"{'#'*70}")

    for i, image_path in enumerate(images, 1):
        result = test_image(str(image_path), i, with_notes=True)
        if result:
            results_with_notes.append(result)
        time.sleep(2)  # 避免频率限制

    # 汇总结果
    print(f"\n\n{'='*70}")
    print("测试汇总")
    print(f"{'='*70}")

    print(f"\n【仅图片模式】")
    print(f"成功: {len(results_no_notes)}/{len(images)}")
    if results_no_notes:
        avg_words = sum(r['word_count'] for r in results_no_notes) / len(results_no_notes)
        avg_score = sum(r['word_score'] for r in results_no_notes) / len(results_no_notes)
        total_tokens = sum(r['usage']['total_tokens'] for r in results_no_notes)
        print(f"平均字数: {avg_words:.1f} 字")
        print(f"平均字数得分: {avg_score:.1f}/15")
        print(f"总Token: {total_tokens}")

        over_limit = [r for r in results_no_notes if r['word_count'] > 180]
        print(f"超出字数限制: {len(over_limit)}/{len(results_no_notes)}")

    print(f"\n【图片+备注模式】")
    print(f"成功: {len(results_with_notes)}/{len(images)}")
    if results_with_notes:
        avg_words = sum(r['word_count'] for r in results_with_notes) / len(results_with_notes)
        avg_score = sum(r['word_score'] for r in results_with_notes) / len(results_with_notes)
        total_tokens = sum(r['usage']['total_tokens'] for r in results_with_notes)
        print(f"平均字数: {avg_words:.1f} 字")
        print(f"平均字数得分: {avg_score:.1f}/15")
        print(f"总Token: {total_tokens}")

        over_limit = [r for r in results_with_notes if r['word_count'] > 180]
        print(f"超出字数限制: {len(over_limit)}/{len(results_with_notes)}")

    # 保存结果
    output = {
        "test_time": time.strftime("%Y-%m-%d %H:%M:%S"),
        "prompt_version": "1.1",
        "model": "qwen-vl-max",
        "results_no_notes": results_no_notes,
        "results_with_notes": results_with_notes
    }

    with open("test_results_full.json", "w", encoding="utf-8") as f:
        json.dump(output, f, ensure_ascii=False, indent=2)

    print(f"\n✓ 详细结果已保存到: test_results_full.json")
    print(f"\n下一步: 根据 evaluation_criteria.md 进行人工评分")

if __name__ == "__main__":
    main()
