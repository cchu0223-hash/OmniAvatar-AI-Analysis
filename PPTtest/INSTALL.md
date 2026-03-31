# PPT讲稿生成测试 - 依赖安装说明

## 依赖问题说明

由于 Python 3.13 对某些包（如 aiohttp）的支持还不完善，建议使用以下方式之一安装依赖：

## 方案1：使用系统 Python（推荐）

```bash
# 使用 --break-system-packages 标志安装
pip3 install --break-system-packages python-pptx pdf2image python-dotenv dashscope
```

## 方案2：使用 Conda 环境

```bash
# 创建 conda 环境
conda create -n ppt-test python=3.11
conda activate ppt-test

# 安装依赖
pip install python-pptx pdf2image python-dotenv dashscope
```

## 方案3：使用 Python 3.11

```bash
# 安装 Python 3.11
brew install python@3.11

# 创建虚拟环境
python3.11 -m venv venv
source venv/bin/activate

# 安装依赖
pip install python-pptx pdf2image python-dotenv dashscope
```

## 系统依赖

无论使用哪种方案，都需要安装系统依赖：

```bash
# macOS
brew install --cask libreoffice
brew install poppler
```

## 验证安装

```bash
# 激活环境（如果使用虚拟环境）
source venv/bin/activate  # 或 conda activate ppt-test

# 测试导入
python3 -c "import dashscope; import pdf2image; from pptx import Presentation; print('所有依赖安装成功！')"
```

## 快速开始（使用方案1）

```bash
# 1. 安装系统依赖
brew install --cask libreoffice
brew install poppler

# 2. 安装 Python 依赖
pip3 install --break-system-packages python-pptx pdf2image python-dotenv dashscope

# 3. 提取备注
python3 extract_ppt_notes.py re-演讲PPT.pptx

# 4. 转换文档
python3 convert_to_images.py re-演讲PPT.pdf images/pdf/

# 5. 执行测试
python3 test_executor.py --api-key "your-key" --limit 5
```

## 常见问题

### Q: 为什么不能使用虚拟环境？
A: Python 3.13 太新，某些依赖包（如 aiohttp）还没有完全支持。建议使用 Python 3.11 或直接使用系统 Python。

### Q: --break-system-packages 安全吗？
A: 对于开发测试环境是安全的。如果担心影响系统，建议使用方案2或方案3。

### Q: 如何卸载这些包？
A: 使用 `pip3 uninstall` 命令卸载即可。
