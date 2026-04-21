"""
POST /api/upload — 接收文件，转图片，提取备注，写库，返回 fileId
"""
import os
import uuid
from pathlib import Path

from fastapi import APIRouter, File, UploadFile, HTTPException
import aiofiles

from db import insert_file, get_file
from services.convert import convert_to_images
from services.extract_notes import extract_notes

router = APIRouter()

UPLOAD_DIR = Path(__file__).parent.parent / "uploads"
IMAGES_DIR = Path(__file__).parent.parent / "images"
MAX_SIZE = 300 * 1024 * 1024   # 300 MB
MAX_PAGES = 80
ALLOWED_EXT = {".ppt", ".pptx", ".pdf", ".doc", ".docx"}


@router.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXT:
        raise HTTPException(400, f"不支持的文件格式: {ext}")

    # 读取全部内容以获取大小（multipart 不保证 content-length 准确）
    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(400, "文件超过 300MB 上限")

    file_id = uuid.uuid4().hex
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    file_path = UPLOAD_DIR / f"{file_id}{ext}"

    async with aiofiles.open(file_path, "wb") as f:
        await f.write(content)

    # 转图片（同步，在线程池中执行）
    img_dir = IMAGES_DIR / file_id
    img_dir.mkdir(parents=True, exist_ok=True)

    try:
        image_paths = await _run_sync(convert_to_images, str(file_path), str(img_dir))
    except Exception as e:
        raise HTTPException(500, f"文件解析失败: {e}")

    page_count = len(image_paths)
    if page_count > MAX_PAGES:
        raise HTTPException(400, f"文件页数 ({page_count}) 超过 {MAX_PAGES} 页上限")

    # 提取备注（静默）
    notes_dict = await _run_sync(extract_notes, str(file_path))

    # 备注 key 统一转为 int
    notes_dict = {int(k): v for k, v in notes_dict.items() if v}
    has_notes = bool(notes_dict)

    insert_file(
        file_id=file_id,
        file_name=file.filename,
        file_size=len(content),
        page_count=page_count,
        file_path=str(file_path),
        images_dir=str(img_dir),
        has_notes=has_notes,
        notes_dict=notes_dict if has_notes else None,
    )

    return {
        "fileId": file_id,
        "fileName": file.filename,
        "pageCount": page_count,
        "hasNotes": has_notes,
    }


import asyncio

async def _run_sync(fn, *args):
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, fn, *args)
