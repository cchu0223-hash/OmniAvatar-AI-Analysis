#!/bin/bash
# Word文档转图片工具

set -e

if [ $# -lt 2 ]; then
    echo "用法: ./convert_word_simple.sh <Word文件> <输出目录>"
    echo "示例: ./convert_word_simple.sh document.docx images/word/"
    exit 1
fi

WORD_FILE="$1"
OUTPUT_DIR="$2"

# 创建输出目录
mkdir -p "$OUTPUT_DIR"

echo "正在转换Word文档: $WORD_FILE"

# 检查Word文件是否存在
if [ ! -f "$WORD_FILE" ]; then
    echo "错误: Word文件不存在: $WORD_FILE"
    exit 1
fi

# 检查LibreOffice是否安装
if ! command -v soffice &> /dev/null; then
    echo "错误: 未找到LibreOffice"
    echo "请先安装: brew install --cask libreoffice"
    echo "或等待后台安装完成..."
    exit 1
fi

# 第1步：Word转PDF
echo ""
echo "第1步: 将Word转换为PDF..."
TEMP_DIR=$(mktemp -d)
WORD_BASENAME=$(basename "$WORD_FILE" .docx)
PDF_FILE="$TEMP_DIR/${WORD_BASENAME}.pdf"

soffice --headless --convert-to pdf --outdir "$TEMP_DIR" "$WORD_FILE"

if [ ! -f "$PDF_FILE" ]; then
    echo "错误: PDF转换失败"
    exit 1
fi

echo "✓ PDF已生成: $PDF_FILE"

# 第2步：PDF转图片
echo ""
echo "第2步: 将PDF转换为图片..."

if ! command -v pdftoppm &> /dev/null; then
    echo "错误: 未找到pdftoppm工具"
    echo "请先安装Poppler: brew install poppler"
    exit 1
fi

pdftoppm -png -r 200 "$PDF_FILE" "$OUTPUT_DIR/page"

# 重命名文件为统一格式
cd "$OUTPUT_DIR"
for file in page-*.png; do
    if [ -f "$file" ]; then
        num=$(echo "$file" | sed 's/page-\([0-9]*\).png/\1/')
        new_name=$(printf "page_%03d.png" "$num")
        mv "$file" "$new_name"
        echo "  已生成: $new_name"
    fi
done

# 清理临时文件
rm -rf "$TEMP_DIR"

echo ""
echo "✓ 转换完成！"
echo "输出目录: $OUTPUT_DIR"
ls -lh "$OUTPUT_DIR"
