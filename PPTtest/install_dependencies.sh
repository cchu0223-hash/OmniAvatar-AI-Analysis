#!/bin/bash
# 安装测试所需的依赖

set -e

echo "=== 安装 PPT 讲稿生成测试依赖 ==="
echo ""

# 检查操作系统
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "检测到 macOS 系统"
    PACKAGE_MANAGER="brew"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    echo "检测到 Linux 系统"
    PACKAGE_MANAGER="apt"
else
    echo "不支持的操作系统: $OSTYPE"
    exit 1
fi

# 安装 LibreOffice (用于 PPT/Word 转 PDF)
echo ""
echo "1. 安装 LibreOffice..."
if command -v soffice &> /dev/null; then
    echo "✓ LibreOffice 已安装"
else
    if [ "$PACKAGE_MANAGER" = "brew" ]; then
        brew install --cask libreoffice
    else
        sudo apt-get update
        sudo apt-get install -y libreoffice
    fi
    echo "✓ LibreOffice 安装完成"
fi

# 安装 Poppler (用于 PDF 转图片)
echo ""
echo "2. 安装 Poppler..."
if [ "$PACKAGE_MANAGER" = "brew" ]; then
    if brew list poppler &> /dev/null; then
        echo "✓ Poppler 已安装"
    else
        brew install poppler
        echo "✓ Poppler 安装完成"
    fi
else
    if dpkg -l | grep -q poppler-utils; then
        echo "✓ Poppler 已安装"
    else
        sudo apt-get install -y poppler-utils
        echo "✓ Poppler 安装完成"
    fi
fi

# 安装 Python 依赖
echo ""
echo "3. 安装 Python 依赖..."
echo "注意: 由于 Python 3.13 兼容性问题，使用 --break-system-packages 标志"
pip3 install --break-system-packages python-pptx pdf2image python-dotenv dashscope

echo ""
echo "=== 依赖安装完成 ==="
echo ""
echo "下一步:"
echo "1. 运行 python3 extract_ppt_notes.py re-演讲PPT.pptx 提取备注"
echo "2. 运行 python3 convert_to_images.py <文档> <输出目录> 转换文档"
echo "3. 运行 python3 test_executor.py --api-key <key> 开始测试"
echo ""
echo "详细说明请查看 INSTALL.md"
