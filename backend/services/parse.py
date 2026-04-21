"""
图片 → Qwen-VL → 讲稿  异步流式解析服务
逐页调用模型，通过 async generator yield 结果
"""
import asyncio
import base64
import time
from pathlib import Path
from typing import AsyncGenerator

import dashscope
from dashscope import MultiModalConversation

from prompt import build_prompt, get_system_message, calc_word_limit


def _encode_image(image_path: str) -> str:
    ext = Path(image_path).suffix.lower()
    mime = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"}.get(ext, "image/png")
    with open(image_path, "rb") as f:
        data = base64.b64encode(f.read()).decode("utf-8")
    return f"data:{mime};base64,{data}"


def _call_model(api_key: str, model: str, image_path: str, prompt: str,
                system_msg: str = None) -> str:
    """同步调用 Qwen-VL，重试 3 次"""
    dashscope.api_key = api_key
    image_url = _encode_image(image_path)
    messages = []
    if system_msg:
        messages.append({"role": "system", "content": [{"text": system_msg}]})
    messages.append(
        {
            "role": "user",
            "content": [
                {"image": image_url},
                {"text": prompt},
            ],
        }
    )
    last_err = ""
    for attempt in range(3):
        try:
            resp = MultiModalConversation.call(
                model=model,
                messages=messages,
                max_length=600,
                temperature=0.7,
                top_p=0.8,
            )
            if resp.status_code == 200:
                content = resp.output.choices[0].message.content
                # content 可能是 str 或 list[dict]
                if isinstance(content, list):
                    return "".join(
                        item.get("text", "") for item in content if isinstance(item, dict)
                    )
                return str(content)
            last_err = f"{resp.code}: {resp.message}"
            if resp.code not in ("RequestLimitExceeded", "InternalError"):
                break
        except Exception as e:
            last_err = str(e)
        if attempt < 2:
            time.sleep(2 ** attempt)
    raise RuntimeError(f"Qwen-VL 调用失败: {last_err}")


async def parse_pages(
    api_key: str,
    model: str,
    image_paths: list[str],
    notes_dict: dict,
    config: dict,
) -> AsyncGenerator[dict, None]:
    """
    逐页解析，yield:
      {"type": "page_complete", "page": n, "total": N, "text": "..."}
    或
      {"type": "page_error",    "page": n, "total": N, "error": "..."}
    """
    total = len(image_paths)
    loop = asyncio.get_event_loop()
    system_msg = get_system_message(config)

    for i, img_path in enumerate(sorted(image_paths), 1):
        page_notes = notes_dict.get(i, "") or notes_dict.get(str(i), "")
        word_limit = calc_word_limit(config, total, notes_text=page_notes or None)
        prompt = build_prompt(config, notes_text=page_notes if page_notes else None,
                              word_limit=word_limit)

        try:
            text = await loop.run_in_executor(
                None, _call_model, api_key, model, img_path, prompt, system_msg
            )
            text = text[:5000]  # 绝对上限
            yield {"type": "page_complete", "page": i, "total": total, "text": text}
        except Exception as e:
            yield {"type": "page_error", "page": i, "total": total, "error": str(e)}
