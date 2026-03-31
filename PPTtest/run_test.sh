#!/bin/bash
# 一键执行测试脚本

set -e

BASE_DIR="/Volumes/ORICO/PromptTestOmniAvatar/PPTtest"
cd "$BASE_DIR"

# 读取API Key
if [ -f "API.env" ]; then
    API_KEY=$(grep "API Key" API.env | cut -d'=' -f2 | xargs)
else
    echo "错误: 未找到 API.env 文件"
    exit 1
fi

echo "=== PPT讲稿生成测试 - 一键执行 ==="
echo ""

# 显示菜单
echo "请选择操作:"
echo "1. 提取PPT备注信息"
echo "2. 转换文档为图片"
echo "3. 测试单个图片"
echo "4. 批量测试 PDF"
echo "5. 批量测试 PPT"
echo "6. 批量测试 Word"
echo "7. 测试所有文档 (限制5张)"
echo "8. 测试所有文档 (全部)"
echo "9. 测试所有文档 (使用备注信息)"
echo ""
read -p "请输入选项 (1-9): " choice

case $choice in
    1)
        echo "提取PPT备注信息..."
        python3 extract_ppt_notes.py "re-演讲PPT.pptx"
        ;;
    2)
        echo "开始转换文档..."
        ./quick_start.sh
        ;;
    3)
        read -p "请输入图片路径: " image_path
        python3 test_executor.py --api-key "$API_KEY" --base-dir "$BASE_DIR" --single "$image_path"
        ;;
    4)
        echo "批量测试 PDF..."
        python3 test_executor.py --api-key "$API_KEY" --base-dir "$BASE_DIR" --doc-type pdf
        ;;
    5)
        echo "批量测试 PPT..."
        python3 test_executor.py --api-key "$API_KEY" --base-dir "$BASE_DIR" --doc-type ppt
        ;;
    6)
        echo "批量测试 Word..."
        python3 test_executor.py --api-key "$API_KEY" --base-dir "$BASE_DIR" --doc-type word
        ;;
    7)
        echo "测试所有文档 (限制5张)..."
        python3 test_executor.py --api-key "$API_KEY" --base-dir "$BASE_DIR" --limit 5
        ;;
    8)
        echo "测试所有文档 (全部)..."
        python3 test_executor.py --api-key "$API_KEY" --base-dir "$BASE_DIR"
        ;;
    9)
        echo "测试所有文档 (使用备注信息)..."
        python3 test_executor.py --api-key "$API_KEY" --base-dir "$BASE_DIR" --with-notes --prompt-version 1.1 --limit 5
        ;;
    *)
        echo "无效选项"
        exit 1
        ;;
esac

echo ""
echo "=== 完成 ==="
