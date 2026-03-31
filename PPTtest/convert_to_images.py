#!/usr/bin/env python3
"""
文档转图片工具
支持PPT、PDF、Word文档转换为图片
"""

import os
import sys
from pathlib import Path

def convert_pdf_to_images(pdf_path, output_dir):
    """将PDF转换为图片"""
    try:
        from pdf2image import convert_from_path

        print(f"正在转换PDF: {pdf_path}")
        images = convert_from_path(pdf_path, dpi=200)

        output_paths = []
        for i, image in enumerate(images, 1):
            output_path = os.path.join(output_dir, f"page_{i:03d}.png")
            image.save(output_path, 'PNG')
            output_paths.append(output_path)
            print(f"  已保存: page_{i:03d}.png")

        return output_paths
    except ImportError:
        print("错误: 需要安装 pdf2image 库")
        print("安装命令: pip install pdf2image")
        print("macOS还需要: brew install poppler")
        return []

def convert_ppt_to_images(ppt_path, output_dir):
    """将PPT转换为图片 - 先转PDF再转图片"""
    try:
        # macOS可以使用soffice命令行工具
        import subprocess

        print(f"正在转换PPT: {ppt_path}")

        # 先将PPT转为PDF
        temp_pdf = os.path.join(output_dir, "temp.pdf")
        cmd = [
            "soffice",
            "--headless",
            "--convert-to", "pdf",
            "--outdir", output_dir,
            ppt_path
        ]

        result = subprocess.run(cmd, capture_output=True, text=True)

        if result.returncode != 0:
            print("错误: PPT转PDF失败")
            print("请确保已安装LibreOffice: brew install --cask libreoffice")
            return []

        # 找到生成的PDF文件
        pdf_name = Path(ppt_path).stem + ".pdf"
        pdf_path = os.path.join(output_dir, pdf_name)

        # 将PDF转为图片
        images = convert_pdf_to_images(pdf_path, output_dir)

        # 删除临时PDF
        if os.path.exists(pdf_path):
            os.remove(pdf_path)

        return images
    except Exception as e:
        print(f"错误: {e}")
        return []

def convert_word_to_images(word_path, output_dir):
    """将Word转换为图片 - 先转PDF再转图片"""
    try:
        import subprocess

        print(f"正在转换Word: {word_path}")

        # 先将Word转为PDF
        cmd = [
            "soffice",
            "--headless",
            "--convert-to", "pdf",
            "--outdir", output_dir,
            word_path
        ]

        result = subprocess.run(cmd, capture_output=True, text=True)

        if result.returncode != 0:
            print("错误: Word转PDF失败")
            print("请确保已安装LibreOffice: brew install --cask libreoffice")
            return []

        # 找到生成的PDF文件
        pdf_name = Path(word_path).stem + ".pdf"
        pdf_path = os.path.join(output_dir, pdf_name)

        # 将PDF转为图片
        images = convert_pdf_to_images(pdf_path, output_dir)

        # 删除临时PDF
        if os.path.exists(pdf_path):
            os.remove(pdf_path)

        return images
    except Exception as e:
        print(f"错误: {e}")
        return []

def main():
    if len(sys.argv) < 3:
        print("用法: python convert_to_images.py <文档路径> <输出目录>")
        print("示例: python convert_to_images.py test.pptx ./images/ppt/")
        sys.exit(1)

    input_path = sys.argv[1]
    output_dir = sys.argv[2]

    # 创建输出目录
    os.makedirs(output_dir, exist_ok=True)

    # 根据文件类型选择转换方法
    ext = Path(input_path).suffix.lower()

    if ext == '.pdf':
        images = convert_pdf_to_images(input_path, output_dir)
    elif ext in ['.ppt', '.pptx']:
        images = convert_ppt_to_images(input_path, output_dir)
    elif ext in ['.doc', '.docx']:
        images = convert_word_to_images(input_path, output_dir)
    else:
        print(f"不支持的文件格式: {ext}")
        sys.exit(1)

    print(f"\n转换完成! 共生成 {len(images)} 张图片")
    print(f"输出目录: {output_dir}")

if __name__ == "__main__":
    main()
