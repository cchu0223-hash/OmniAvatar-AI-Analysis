"""
PPTAnalysis 后端入口
启动命令: uvicorn main:app --reload --port 8000
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import db
from routes.upload import router as upload_router
from routes.tasks import router as tasks_router

# 初始化数据库
db.init_db()

app = FastAPI(title="PPTAnalysis API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router)
app.include_router(tasks_router)


# ── 草稿相关 HTTP 接口 ────────────────────────────────────────────

from fastapi import HTTPException
from fastapi.responses import JSONResponse


@app.get("/api/drafts")
def list_drafts():
    return db.get_drafts()


@app.delete("/api/drafts/{draft_id}")
def delete_draft(draft_id: str):
    db.delete_draft(draft_id)
    return {"ok": True}


@app.get("/api/drafts/{draft_id}")
def get_draft(draft_id: str):
    drafts = db.get_drafts()
    for d in drafts:
        if d["draft_id"] == draft_id:
            return d
    raise HTTPException(404, "草稿不存在")
