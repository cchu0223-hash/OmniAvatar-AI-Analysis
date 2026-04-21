"""
读取 .env 配置
"""
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).parent / ".env")

API_KEY: str = os.environ["DASHSCOPE_API_KEY"]
MODEL: str = os.getenv("MODEL", "qwen-vl-max")
