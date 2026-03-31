#!/bin/bash
# 简化版PDF转图片工具 - 使用系统命令

set -e

if [ $# -lt 2 ]; then
    echo "用法: ./convert_pdf_simple.sh <PDF文件> <输出目录>"
    echo "示例: ./convert_pdf_simple.sh re-演讲PPT.pdf images/pdf/"
    exit 1
fi

PDF_FILE="$1"
OUTPUT_DIR="$2"

# 创建输出目录
mkdir -p "$OUTPUT_DIR"

echo "正在转换PDF: $PDF_FILE"
echo "输出目录: $OUTPUT_DIR"

# 检查PDF文件是否存在
if [ ! -f "$PDF_FILE" ]; then
    echo "错误: PDF文件不存在: $PDF_FILE"
    exit 1
fi

# 方式1: 使用sips（macOS自带）
echo ""
echo "方式1: 尝试使用sips（macOS自带工具）..."

# 先转换PDF为临时图片
TEMP_DIR=$(mktemp -d)
echo "临时目录: $TEMP_DIR"

# 使用qlmanage预览PDF并截图（macOS自带）
echo "使用qlmanage生成预览..."

# 获取PDF页数
PAGE_COUNT=$(mdls -name kMDItemNumberOfPages -raw "$PDF_FILE")
echo "PDF总页数: $PAGE_COUNT"

if [ "$PAGE_COUNT" = "(null)" ] || [ -z "$PAGE_COUNT" ]; then
    echo "无法获取页数，尝试使用pdfinfo..."
    if command -v pdfinfo &> /dev/null; then
        PAGE_COUNT=$(pdfinfo "$PDF_FILE" | grep "Pages:" | awk '{print $2}')
        echo "PDF总页数: $PAGE_COUNT"
    else
        echo "警告: 无法确定页数，假设为10页"
        PAGE_COUNT=10
    fi
fi

# 方式2: 如果安装了poppler，使用pdftoppm
if command -v pdftoppm &> /dev/null; then
    echo ""
    echo "方式2: 使用pdftoppm（Poppler工具）..."
    pdftoppm -png -r 200 "$PDF_FILE" "$OUTPUT_DIR/page"

    # 重命名文件为统一格式
    cd "$OUTPUT_DIR"
    for file in page-*.png; do
        if [ -f "$file" ]; then
            # 提取页码并格式化
            num=$(echo "$file" | sed 's/page-\([0-9]*\).png/\1/')
            new_name=$(printf "page_%03d.png" "$num")
            mv "$file" "$new_name"
            echo "  已生成: $new_name"
        fi
    done

    echo ""
    echo "✓ 转换完成！"
    echo "输出目录: $OUTPUT_DIR"
    ls -lh "$OUTPUT_DIR"

else
    echo ""
    echo "错误: 未找到pdftoppm工具"
    echo "请先安装Poppler: brew install poppler"
    echo ""
    echo "或者等待后台安装完成..."
    exit 1
fi
