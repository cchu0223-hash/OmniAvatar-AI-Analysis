#!/usr/bin/env python3
"""
PPT备注提取工具
从PPT文件中提取每一页的备注信息
"""

import sys
import json
from pathlib import Path

try:
    from pptx import Presentation
except ImportError:
    print("请安装 python-pptx: pip install python-pptx")
    sys.exit(1)


def extract_notes_from_ppt(ppt_path: str) -> dict:
    """
    从PPT中提取所有页面的备注

    Args:
        ppt_path: PPT文件路径

    Returns:
        字典，key为页码（从1开始），value为备注文本
    """
    prs = Presentation(ppt_path)
    notes_dict = {}

    for i, slide in enumerate(prs.slides, 1):
        # 获取备注
        notes_slide = slide.notes_slide
        if notes_slide and notes_slide.notes_text_frame:
            notes_text = notes_slide.notes_text_frame.text.strip()
            if notes_text:
                notes_dict[i] = notes_text
            else:
                notes_dict[i] = ""
        else:
            notes_dict[i] = ""

    return notes_dict


def save_notes_to_json(notes_dict: dict, output_path: str):
    """
    保存备注到JSON文件

    Args:
        notes_dict: 备注字典
        output_path: 输出文件路径
    """
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(notes_dict, f, ensure_ascii=False, indent=2)

    print(f"备注已保存到: {output_path}")


def main():
    if len(sys.argv) < 2:
        print("用法: python extract_ppt_notes.py <PPT文件路径> [输出JSON路径]")
        print("示例: python extract_ppt_notes.py test.pptx notes.json")
        sys.exit(1)

    ppt_path = sys.argv[1]
    output_path = sys.argv[2] if len(sys.argv) > 2 else None

    # 默认输出路径
    if not output_path:
        ppt_name = Path(ppt_path).stem
        output_path = f"{ppt_name}_notes.json"

    print(f"正在提取PPT备注: {ppt_path}")

    # 提取备注
    notes_dict = extract_notes_from_ppt(ppt_path)

    # 打印统计信息
    total_pages = len(notes_dict)
    pages_with_notes = sum(1 for text in notes_dict.values() if text)

    print(f"\n统计信息:")
    print(f"  总页数: {total_pages}")
    print(f"  有备注的页数: {pages_with_notes}")
    print(f"  无备注的页数: {total_pages - pages_with_notes}")

    # 打印每页备注预览
    print(f"\n备注预览:")
    for page_num, notes_text in notes_dict.items():
        if notes_text:
            preview = notes_text[:50] + "..." if len(notes_text) > 50 else notes_text
            print(f"  第{page_num}页: {preview}")
        else:
            print(f"  第{page_num}页: (无备注)")

    # 保存到JSON
    save_notes_to_json(notes_dict, output_path)


if __name__ == "__main__":
    main()
