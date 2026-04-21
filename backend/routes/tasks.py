"""
POST /api/tasks       — 创建解析任务
WS   /ws/tasks/{taskId} — 实时推送解析进度
"""
import json
import uuid

from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import BaseModel

import db
from services.parse import parse_pages
from config import API_KEY, MODEL

router = APIRouter()


class CreateTaskBody(BaseModel):
    fileId: str
    config: dict


@router.post("/api/tasks")
async def create_task(body: CreateTaskBody):
    file_rec = db.get_file(body.fileId)
    if not file_rec:
        raise HTTPException(404, "文件不存在")

    task_id = uuid.uuid4().hex
    draft_id = uuid.uuid4().hex

    db.insert_task(task_id, body.fileId, body.config)
    db.insert_draft(draft_id, task_id, file_rec["file_name"], file_rec["page_count"])

    return {"taskId": task_id, "draftId": draft_id}


@router.websocket("/ws/tasks/{task_id}")
async def task_ws(websocket: WebSocket, task_id: str):
    await websocket.accept()

    task = db.get_task(task_id)
    if not task:
        await websocket.send_json({"type": "error", "message": "任务不存在"})
        await websocket.close()
        return

    file_rec = db.get_file(task["file_id"])
    if not file_rec:
        await websocket.send_json({"type": "error", "message": "文件记录丢失"})
        await websocket.close()
        return

    import os
    from pathlib import Path

    img_dir = Path(file_rec["images_dir"])
    image_paths = sorted(img_dir.glob("page_*.png"), key=lambda p: p.name)
    image_paths = [str(p) for p in image_paths]

    notes_dict = file_rec.get("notes_dict") or {}
    config = task["config"]

    scripts: list[str] = []
    db.update_task_status(task_id, "processing")

    try:
        async for event in parse_pages(API_KEY, MODEL, image_paths, notes_dict, config):
            await websocket.send_json(event)

            if event["type"] == "page_complete":
                scripts.append(event["text"])
            else:
                scripts.append("")   # 失败页占位

            current = event["page"]
            total = event["total"]
            status = "processing" if current < total else "done"
            db.update_draft(task_id, scripts, current, status)

        db.update_task_status(task_id, "done")
        await websocket.send_json({"type": "done", "total": len(scripts)})

    except WebSocketDisconnect:
        pass
    except Exception as e:
        db.update_task_status(task_id, "error")
        try:
            await websocket.send_json({"type": "error", "message": str(e)})
        except Exception:
            pass
    finally:
        try:
            await websocket.close()
        except Exception:
            pass
