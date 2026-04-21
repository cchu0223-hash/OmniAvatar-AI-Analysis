"""
SQLite 数据库 — 仅存 files / tasks / drafts 三张表
"""
import sqlite3
import json
from pathlib import Path

DB_PATH = Path(__file__).parent / "pptanalysis.db"


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_conn()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS files (
            file_id    TEXT PRIMARY KEY,
            file_name  TEXT NOT NULL,
            file_size  INTEGER NOT NULL,
            page_count INTEGER NOT NULL,
            file_path  TEXT NOT NULL,
            images_dir TEXT NOT NULL,
            has_notes  INTEGER NOT NULL DEFAULT 0,
            notes_json TEXT,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS tasks (
            task_id    TEXT PRIMARY KEY,
            file_id    TEXT NOT NULL,
            config     TEXT NOT NULL,
            status     TEXT NOT NULL DEFAULT 'processing',
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS drafts (
            draft_id   TEXT PRIMARY KEY,
            task_id    TEXT NOT NULL,
            file_name  TEXT NOT NULL,
            scripts    TEXT NOT NULL DEFAULT '[]',
            status     TEXT NOT NULL DEFAULT 'processing',
            page_count INTEGER NOT NULL DEFAULT 0,
            current_page INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
    """)
    conn.commit()
    conn.close()


# ── files ──────────────────────────────────────────────────────

def insert_file(file_id, file_name, file_size, page_count,
                file_path, images_dir, has_notes, notes_dict):
    conn = get_conn()
    conn.execute(
        """INSERT INTO files
           (file_id, file_name, file_size, page_count,
            file_path, images_dir, has_notes, notes_json)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (file_id, file_name, file_size, page_count,
         str(file_path), str(images_dir),
         1 if has_notes else 0,
         json.dumps(notes_dict, ensure_ascii=False) if notes_dict else None)
    )
    conn.commit()
    conn.close()


def get_file(file_id) -> dict | None:
    conn = get_conn()
    row = conn.execute(
        "SELECT * FROM files WHERE file_id = ?", (file_id,)
    ).fetchone()
    conn.close()
    if not row:
        return None
    d = dict(row)
    d["notes_dict"] = json.loads(d["notes_json"]) if d["notes_json"] else {}
    return d


# ── tasks ──────────────────────────────────────────────────────

def insert_task(task_id, file_id, config: dict):
    conn = get_conn()
    conn.execute(
        """INSERT INTO tasks (task_id, file_id, config)
           VALUES (?, ?, ?)""",
        (task_id, file_id, json.dumps(config, ensure_ascii=False))
    )
    conn.commit()
    conn.close()


def update_task_status(task_id, status):
    conn = get_conn()
    conn.execute(
        """UPDATE tasks SET status = ?, updated_at = datetime('now')
           WHERE task_id = ?""",
        (status, task_id)
    )
    conn.commit()
    conn.close()


def get_task(task_id) -> dict | None:
    conn = get_conn()
    row = conn.execute(
        "SELECT * FROM tasks WHERE task_id = ?", (task_id,)
    ).fetchone()
    conn.close()
    if not row:
        return None
    d = dict(row)
    d["config"] = json.loads(d["config"])
    return d


# ── drafts ─────────────────────────────────────────────────────

def insert_draft(draft_id, task_id, file_name, page_count):
    conn = get_conn()
    conn.execute(
        """INSERT INTO drafts (draft_id, task_id, file_name, page_count)
           VALUES (?, ?, ?, ?)""",
        (draft_id, task_id, file_name, page_count)
    )
    conn.commit()
    conn.close()


def update_draft(task_id, scripts: list, current_page: int, status: str):
    conn = get_conn()
    conn.execute(
        """UPDATE drafts
           SET scripts = ?, current_page = ?, status = ?,
               updated_at = datetime('now')
           WHERE task_id = ?""",
        (json.dumps(scripts, ensure_ascii=False), current_page, status, task_id)
    )
    conn.commit()
    conn.close()


def get_drafts() -> list:
    conn = get_conn()
    rows = conn.execute(
        "SELECT * FROM drafts ORDER BY created_at DESC"
    ).fetchall()
    conn.close()
    result = []
    for row in rows:
        d = dict(row)
        d["scripts"] = json.loads(d["scripts"])
        result.append(d)
    return result


def delete_draft(draft_id):
    conn = get_conn()
    conn.execute("DELETE FROM drafts WHERE draft_id = ?", (draft_id,))
    conn.commit()
    conn.close()
