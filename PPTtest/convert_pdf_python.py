#!/usr/bin/env python3
"""
使用pdf2image库转换PDF为图片（不依赖命令行工具）
"""

import sys
import os
from pathlib import Path

try:
    from pdf2image import convert_from_path
except ImportError:
    print("错误: 需要安装 pdf2image")
    print("运行: pip3 install --break-system-packages pdf2image")
    sys.exit(1)

def convert_pdf(pdf_path, output_dir, dpi=200):
    """转换PDF为图片"""

    # 创建输出目录
    os.makedirs(output_dir, exist_ok=True)

    print(f"正在转换PDF: {pdf_path}")
    print(f"输出目录: {output_dir}")
    print(f"DPI: {dpi}")

    try:
        # 转换PDF为图片
        images = convert_from_path(pdf_path, dpi=dpi)

        print(f"\n找到 {len(images)} 页")

        # 保存图片
        for i, image in enumerate(images, 1):
            output_path = os.path.join(output_dir, f"page_{i:03d}.png")
            image.save(output_path, 'PNG')
            print(f"  已保存: page_{i:03d}.png")

        print(f"\n✓ 转换完成！共生成 {len(images)} 张图片")
        print(f"输出目录: {output_dir}")

        return True

    except Exception as e:
        print(f"\n✗ 转换失败: {e}")
        return False

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("用法: python3 convert_pdf_python.py <PDF文件> <输出目录>")
        print("示例: python3 convert_pdf_python.py re-演讲PPT.pdf images/pdf/")
        sys.exit(1)

    pdf_path = sys.argv[1]
    output_dir = sys.argv[2]

    if not os.path.exists(pdf_path):
        print(f"错误: PDF文件不存在: {pdf_path}")
        sys.exit(1)

    success = convert_pdf(pdf_path, output_dir)
    sys.exit(0 if success else 1)
