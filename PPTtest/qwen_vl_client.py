#!/usr/bin/env python3
"""
通义千问 VL 模型客户端
用于调用阿里云百炼平台的 qwen-vl 模型进行图像理解和讲稿生成
"""

import os
import json
import time
import base64
import logging
from typing import Dict, Optional, Tuple
from pathlib import Path

try:
    import dashscope
    from dashscope import MultiModalConversation
except ImportError:
    print("请安装 dashscope: pip install dashscope")
    exit(1)

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class QwenVLClient:
    """通义千问 VL 模型客户端"""

    def __init__(self, api_key: str, model: str = "qwen-vl-max"):
        """
        初始化客户端

        Args:
            api_key: 阿里云 API Key
            model: 模型名称，默认 qwen-vl-max
        """
        self.api_key = api_key
        self.model = model
        dashscope.api_key = api_key

        logger.info(f"初始化 QwenVL 客户端，模型: {model}")

    def encode_image_to_base64(self, image_path: str) -> str:
        """
        将本地图片编码为 base64

        Args:
            image_path: 图片路径

        Returns:
            base64 编码的图片数据 URL
        """
        with open(image_path, 'rb') as f:
            image_data = base64.b64encode(f.read()).decode('utf-8')

        # 根据文件扩展名确定 MIME 类型
        ext = Path(image_path).suffix.lower()
        mime_types = {
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.bmp': 'image/bmp',
            '.gif': 'image/gif'
        }
        mime_type = mime_types.get(ext, 'image/png')

        return f"data:{mime_type};base64,{image_data}"

    def generate_script(
        self,
        image_path: str,
        prompt: str,
        notes_text: str = None,
        max_tokens: int = 2000,
        temperature: float = 0.7,
        top_p: float = 0.8,
        max_retries: int = 3
    ) -> Tuple[Optional[str], Optional[Dict]]:
        """
        生成讲稿

        Args:
            image_path: 图片路径
            prompt: 提示词
            notes_text: PPT备注信息（可选）
            max_tokens: 最大生成token数
            temperature: 温度参数
            top_p: top_p参数
            max_retries: 最大重试次数

        Returns:
            (生成的讲稿, 元数据字典) 或 (None, 错误信息)
        """
        logger.info(f"开始生成讲稿: {image_path}")

        # 编码图片
        try:
            image_url = self.encode_image_to_base64(image_path)
        except Exception as e:
            logger.error(f"图片编码失败: {e}")
            return None, {"error": str(e)}

        # 构建消息
        # 如果有备注信息，将其整合到prompt中
        full_prompt = prompt
        if notes_text:
            full_prompt = f"{prompt}\n\n【页面备注】\n{notes_text}"
            logger.info(f"已整合备注信息，长度: {len(notes_text)} 字符")

        messages = [
            {
                "role": "user",
                "content": [
                    {"image": image_url},
                    {"text": full_prompt}
                ]
            }
        ]

        # 重试逻辑
        for attempt in range(max_retries):
            try:
                start_time = time.time()

                # 调用API
                response = MultiModalConversation.call(
                    model=self.model,
                    messages=messages,
                    max_length=max_tokens,
                    temperature=temperature,
                    top_p=top_p
                )

                response_time = time.time() - start_time

                # 检查响应
                if response.status_code == 200:
                    output = response.output.choices[0].message.content
                    usage = response.usage

                    metadata = {
                        "success": True,
                        "request_id": response.request_id,
                        "response_time_ms": int(response_time * 1000),
                        "tokens": {
                            "input": usage.input_tokens,
                            "output": usage.output_tokens,
                            "total": usage.total_tokens
                        },
                        "model": self.model,
                        "image_path": image_path
                    }

                    logger.info(
                        f"生成成功 - 耗时: {response_time:.2f}s, "
                        f"Token: {usage.total_tokens}"
                    )

                    return output, metadata
                else:
                    error_msg = f"API错误: {response.code} - {response.message}"
                    logger.error(error_msg)

                    # 判断是否可重试
                    if response.code in ['RequestLimitExceeded', 'InternalError']:
                        if attempt < max_retries - 1:
                            wait_time = 2 ** attempt
                            logger.info(f"等待 {wait_time}s 后重试...")
                            time.sleep(wait_time)
                            continue

                    return None, {
                        "success": False,
                        "error": error_msg,
                        "code": response.code,
                        "request_id": response.request_id
                    }

            except Exception as e:
                logger.error(f"调用失败 (尝试 {attempt + 1}/{max_retries}): {e}")

                if attempt < max_retries - 1:
                    wait_time = 2 ** attempt
                    logger.info(f"等待 {wait_time}s 后重试...")
                    time.sleep(wait_time)
                else:
                    return None, {
                        "success": False,
                        "error": str(e)
                    }

        return None, {"success": False, "error": "达到最大重试次数"}


def main():
    """测试函数"""
    import sys

    if len(sys.argv) < 3:
        print("用法: python qwen_vl_client.py <API_KEY> <图片路径> [prompt文件路径]")
        sys.exit(1)

    api_key = sys.argv[1]
    image_path = sys.argv[2]
    prompt_file = sys.argv[3] if len(sys.argv) > 3 else "Prompt1.0"

    # 读取prompt
    with open(prompt_file, 'r', encoding='utf-8') as f:
        prompt = f.read()

    # 创建客户端
    client = QwenVLClient(api_key)

    # 生成讲稿
    script, metadata = client.generate_script(image_path, prompt)

    if script:
        print("\n=== 生成的讲稿 ===")
        print(script)
        print("\n=== 元数据 ===")
        print(json.dumps(metadata, indent=2, ensure_ascii=False))
    else:
        print("\n生成失败:")
        print(json.dumps(metadata, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
