"""
文件转图片服务 — 支持 PPT/PPTX/PDF/DOC/DOCX
返回按页码排序的 PNG 路径列表
"""
import subprocess
from pathlib import Path
from pdf2image import convert_from_path


def convert_to_images(file_path: str, output_dir: str) -> list[str]:
    """
    将文档转换为图片列表

    Args:
        file_path: 原始文件路径
        output_dir: 图片输出目录（已存在）

    Returns:
        按页码排序的 PNG 绝对路径列表；失败时抛出 RuntimeError
    """
    src = Path(file_path)
    ext = src.suffix.lower()
    out = Path(output_dir)

    if ext == ".pdf":
        return _pdf_to_images(src, out)
    elif ext in (".ppt", ".pptx", ".doc", ".docx"):
        return _office_to_images(src, out)
    else:
        raise RuntimeError(f"不支持的文件格式: {ext}")


def _pdf_to_images(pdf_path: Path, out_dir: Path) -> list[str]:
    images = convert_from_path(str(pdf_path), dpi=200)
    paths = []
    for i, img in enumerate(images, 1):
        p = out_dir / f"page_{i:03d}.png"
        img.save(str(p), "PNG")
        paths.append(str(p))
    return paths


def _office_to_images(src: Path, out_dir: Path) -> list[str]:
    result = subprocess.run(
        ["soffice", "--headless", "--convert-to", "pdf",
         "--outdir", str(out_dir), str(src)],
        capture_output=True, text=True
    )
    if result.returncode != 0:
        raise RuntimeError(
            f"LibreOffice 转换失败: {result.stderr.strip()}"
        )

    pdf_path = out_dir / (src.stem + ".pdf")
    if not pdf_path.exists():
        raise RuntimeError("LibreOffice 未生成 PDF 文件")

    paths = _pdf_to_images(pdf_path, out_dir)
    pdf_path.unlink(missing_ok=True)
    return paths
