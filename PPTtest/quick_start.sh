#!/bin/bash
# PPT讲稿生成测试 - 快速开始脚本

set -e

echo "=== PPT讲稿生成Prompt测试 - 快速开始 ==="
echo ""

# 检查依赖
echo "1. 检查依赖..."

# 检查Python
if ! command -v python3 &> /dev/null; then
    echo "❌ 未找到Python3，请先安装"
    exit 1
fi
echo "✓ Python3 已安装"

# 检查LibreOffice (用于PPT/Word转PDF)
if ! command -v soffice &> /dev/null; then
    echo "⚠️  未找到LibreOffice，无法转换PPT/Word"
    echo "   安装命令: brew install --cask libreoffice"
else
    echo "✓ LibreOffice 已安装"
fi

# 检查Python依赖
echo ""
echo "2. 检查Python依赖..."
if ! python3 -c "import pdf2image" 2>/dev/null; then
    echo "⚠️  未找到pdf2image库"
    echo "   安装命令: pip install pdf2image"
    echo "   macOS还需要: brew install poppler"
else
    echo "✓ pdf2image 已安装"
fi

# 转换测试文档
echo ""
echo "3. 转换测试文档为图片..."

BASE_DIR="/Volumes/ORICO/PromptTestOmniAvatar/PPTtest"

# 转换PDF
echo ""
echo "转换 PDF..."
python3 "$BASE_DIR/convert_to_images.py" \
    "$BASE_DIR/re-演讲PPT.pdf" \
    "$BASE_DIR/images/pdf/"

# 转换PPT
echo ""
echo "转换 PPT..."
python3 "$BASE_DIR/convert_to_images.py" \
    "$BASE_DIR/re-演讲PPT.pptx" \
    "$BASE_DIR/images/ppt/"

# 转换Word
echo ""
echo "转换 Word..."
python3 "$BASE_DIR/convert_to_images.py" \
    "$BASE_DIR/国家电力投资集团有限公司详细介绍.docx" \
    "$BASE_DIR/images/word/"

echo ""
echo "=== 转换完成 ==="
echo ""
echo "下一步："
echo "1. 查看生成的图片: ls -lh images/*/"
echo "2. 使用qwen-vl模型对每张图片生成讲稿"
echo "3. 使用 test_template.md 记录测试结果"
echo "4. 汇总结果到 test_results_summary.md"
