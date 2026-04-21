"""
PPT 备注提取服务 — 静默处理，非 PPT 文件返回空字典
"""
from pathlib import Path


def extract_notes(file_path: str) -> dict:
    """
    提取 PPT/PPTX 文件中每页的备注文本

    Args:
        file_path: 文件路径

    Returns:
        {页码(int): 备注文本(str)} — 页码从 1 开始；
        非 PPT 文件或提取失败时返回 {}
    """
    ext = Path(file_path).suffix.lower()
    if ext not in (".ppt", ".pptx"):
        return {}

    try:
        from pptx import Presentation
        prs = Presentation(file_path)
        notes: dict[int, str] = {}
        for i, slide in enumerate(prs.slides, 1):
            ns = slide.notes_slide
            text = ""
            if ns and ns.notes_text_frame:
                text = ns.notes_text_frame.text.strip()
            notes[i] = text
        return notes
    except Exception:
        # 静默失败，后续只用图片
        return {}
