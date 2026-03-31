#!/usr/bin/env python3
"""
PPT讲稿生成测试执行器
自动化执行测试流程：图片转换 -> API调用 -> 结果记录
"""

import os
import sys
import json
import time
from pathlib import Path
from datetime import datetime
from typing import List, Dict

from qwen_vl_client import QwenVLClient


class TestExecutor:
    """测试执行器"""

    def __init__(self, api_key: str, base_dir: str, with_notes: bool = False, prompt_version: str = "1.0"):
        """
        初始化测试执行器

        Args:
            api_key: 阿里云 API Key
            base_dir: 项目根目录
            with_notes: 是否使用PPT备注信息
            prompt_version: Prompt版本（1.0或1.1）
        """
        self.api_key = api_key
        self.base_dir = Path(base_dir)
        self.client = QwenVLClient(api_key)
        self.with_notes = with_notes
        self.prompt_version = prompt_version

        # 目录路径
        self.images_dir = self.base_dir / "images"
        self.results_dir = self.base_dir / "test_results"
        self.results_dir.mkdir(exist_ok=True)

        # 读取prompt
        prompt_file = self.base_dir / f"Prompt{prompt_version}"
        with open(prompt_file, 'r', encoding='utf-8') as f:
            self.prompt = f.read()

        # 加载备注信息（如果需要）
        self.notes_data = {}
        if with_notes:
            self._load_notes()

        print(f"测试执行器初始化完成")
        print(f"项目目录: {self.base_dir}")
        print(f"Prompt版本: {prompt_version}")
        print(f"使用备注: {'是' if with_notes else '否'}")

    def _load_notes(self):
        """加载所有PPT的备注信息"""
        notes_files = list(self.base_dir.glob("*_notes.json"))

        for notes_file in notes_files:
            doc_name = notes_file.stem.replace("_notes", "")
            try:
                with open(notes_file, 'r', encoding='utf-8') as f:
                    notes = json.load(f)
                    self.notes_data[doc_name] = notes
                    print(f"✓ 已加载备注: {notes_file.name}")
            except Exception as e:
                print(f"✗ 加载备注失败 {notes_file.name}: {e}")

    def _get_notes_for_image(self, image_path: Path) -> str:
        """
        获取图片对应的备注信息

        Args:
            image_path: 图片路径

        Returns:
            备注文本，如果没有则返回空字符串
        """
        if not self.with_notes:
            return ""

        # 从图片路径提取文档名和页码
        # 例如: images/ppt/page_001.png -> re-演讲PPT, 1
        doc_type = image_path.parent.name  # ppt/pdf/word
        page_name = image_path.stem  # page_001

        # 提取页码
        try:
            page_num = int(page_name.split("_")[-1])
        except:
            return ""

        # 查找对应的备注
        for doc_name, notes in self.notes_data.items():
            if doc_type in doc_name.lower():
                return notes.get(str(page_num), "")

        return ""

    def get_test_images(self, doc_type: str = None) -> List[Path]:
        """
        获取测试图片列表

        Args:
            doc_type: 文档类型 (pdf/ppt/word)，None表示所有类型

        Returns:
            图片路径列表
        """
        images = []

        if doc_type:
            type_dir = self.images_dir / doc_type
            if type_dir.exists():
                images.extend(sorted(type_dir.glob("*.png")))
        else:
            for type_dir in ["pdf", "ppt", "word"]:
                path = self.images_dir / type_dir
                if path.exists():
                    images.extend(sorted(path.glob("*.png")))

        return images

    def generate_test_case_id(self, image_path: Path) -> str:
        """
        生成测试用例ID

        Args:
            image_path: 图片路径

        Returns:
            测试用例ID，格式: TC-001_PDF_page_001
        """
        doc_type = image_path.parent.name.upper()
        page_name = image_path.stem

        # 获取已有的测试用例数量
        existing_cases = list(self.results_dir.glob("TC-*.md"))
        case_num = len(existing_cases) + 1

        return f"TC-{case_num:03d}_{doc_type}_{page_name}"

    def run_single_test(self, image_path: Path) -> Dict:
        """
        执行单个测试用例

        Args:
            image_path: 图片路径

        Returns:
            测试结果字典
        """
        test_id = self.generate_test_case_id(image_path)
        print(f"\n{'='*60}")
        print(f"执行测试: {test_id}")
        print(f"图片: {image_path}")
        print(f"{'='*60}")

        # 获取备注信息
        notes_text = self._get_notes_for_image(image_path)
        if notes_text:
            print(f"✓ 找到备注信息，长度: {len(notes_text)} 字符")

        # 调用API生成讲稿
        script, metadata = self.client.generate_script(
            str(image_path),
            self.prompt,
            notes_text=notes_text
        )

        # 构建测试结果
        result = {
            "test_id": test_id,
            "timestamp": datetime.now().isoformat(),
            "image_path": str(image_path),
            "doc_type": image_path.parent.name,
            "page_name": image_path.stem,
            "prompt_version": self.prompt_version,
            "with_notes": self.with_notes,
            "notes_text": notes_text if notes_text else None,
            "success": script is not None,
            "script": script,
            "metadata": metadata
        }

        # 保存测试结果
        self.save_test_result(result)

        return result

    def save_test_result(self, result: Dict):
        """
        保存测试结果到文件

        Args:
            result: 测试结果字典
        """
        test_id = result["test_id"]
        output_file = self.results_dir / f"{test_id}.md"

        # 计算字数
        word_count = len(result["script"]) if result["script"] else 0

        # 生成markdown内容
        content = f"""# 测试用例: {test_id}

## 基本信息
- **测试ID**: {test_id}
- **测试时间**: {result['timestamp']}
- **文档类型**: {result['doc_type'].upper()}
- **页面编号**: {result['page_name']}
- **页面类型**: [待填写: 首页/目录/核心论证/数据支撑/案例/总结/过渡]
- **复杂度**: [待填写: 简单/中等/复杂]
- **Prompt版本**: {result['prompt_version']}
- **使用备注**: {'是' if result.get('with_notes') else '否'}

## 输入信息
**图片路径**: `{result['image_path']}`

**备注信息**: {'有' if result.get('notes_text') else '无'}
{f'```\n{result.get("notes_text", "")}\n```' if result.get('notes_text') else ''}

**页面内容描述**: [待填写]
- 主要元素：
- 图表类型：
- 文字量：

**预期输出要点**: [待填写]
1.
2.
3.

## 实际输出

### 生成的讲稿
```
{result['script'] if result['success'] else '生成失败'}
```

### 生成状态
- **成功**: {'是' if result['success'] else '否'}
- **字数**: {word_count} 字
"""

        if result['success']:
            metadata = result['metadata']
            content += f"""- **响应时间**: {metadata.get('response_time_ms', 0)} ms
- **Token使用**:
  - 输入: {metadata.get('tokens', {}).get('input', 0)}
  - 输出: {metadata.get('tokens', {}).get('output', 0)}
  - 总计: {metadata.get('tokens', {}).get('total', 0)}
- **Request ID**: {metadata.get('request_id', 'N/A')}
"""
        else:
            content += f"""- **错误信息**: {result['metadata'].get('error', 'Unknown error')}
"""

        content += """
## 评估结果

### 定量指标
- **字数检查**:
  - 实际字数: {word_count} 字
  - 标准: ≤200字 (核心页) / ≤60字 (过渡页)
  - 是否通过: [待评估]

### 定性评分 (1-5分)

| 维度 | 得分 | 说明 |
|------|------|------|
| 信息完整性 | /5 | [待评分] 是否提取了所有核心信息 |
| 准确性 | /5 | [待评分] 对图表/数据的解读是否正确 |
| 口语化程度 | /5 | [待评分] 是否适合口头表达 |
| 逻辑连贯性 | /5 | [待评分] 段落衔接是否自然 |
| 页面功能识别 | /5 | [待评分] 是否正确识别页面类型 |
| **总分** | /25 | |

### 通过标准
- 总分 ≥ 20/25
- 单项得分 ≥ 3/5
- 字数符合要求

**本用例是否通过**: [待评估]

## 问题记录
- [ ] [待填写问题1]
- [ ] [待填写问题2]

## 优化建议
[待填写]

---
*自动生成于: {result['timestamp']}*
""".format(word_count=word_count)

        # 写入文件
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write(content)

        print(f"✓ 测试结果已保存: {output_file}")

    def run_batch_test(self, doc_type: str = None, limit: int = None):
        """
        批量执行测试

        Args:
            doc_type: 文档类型 (pdf/ppt/word)
            limit: 限制测试数量
        """
        images = self.get_test_images(doc_type)

        if not images:
            print("未找到测试图片，请先运行 quick_start.sh 转换文档")
            return

        if limit:
            images = images[:limit]

        print(f"\n找到 {len(images)} 张测试图片")
        print(f"开始批量测试...\n")

        results = []
        success_count = 0

        for i, image_path in enumerate(images, 1):
            print(f"\n进度: {i}/{len(images)}")

            try:
                result = self.run_single_test(image_path)
                results.append(result)

                if result['success']:
                    success_count += 1

                # 避免频率限制，每次调用后等待1秒
                if i < len(images):
                    time.sleep(1)

            except Exception as e:
                print(f"✗ 测试失败: {e}")
                continue

        # 打印汇总
        print(f"\n{'='*60}")
        print(f"测试完成!")
        print(f"{'='*60}")
        print(f"总测试数: {len(results)}")
        print(f"成功: {success_count}")
        print(f"失败: {len(results) - success_count}")
        print(f"成功率: {success_count/len(results)*100:.1f}%")
        print(f"\n测试结果保存在: {self.results_dir}")
        print(f"\n下一步:")
        print(f"1. 查看测试结果: ls -lh {self.results_dir}")
        print(f"2. 填写评估信息 (页面类型、复杂度、评分等)")
        print(f"3. 汇总结果到 test_results_summary.md")


def main():
    """主函数"""
    import argparse

    parser = argparse.ArgumentParser(description='PPT讲稿生成测试执行器')
    parser.add_argument('--api-key', required=True, help='阿里云 API Key')
    parser.add_argument('--base-dir', default='.', help='项目根目录')
    parser.add_argument('--doc-type', choices=['pdf', 'ppt', 'word'],
                        help='文档类型 (不指定则测试所有类型)')
    parser.add_argument('--limit', type=int, help='限制测试数量')
    parser.add_argument('--single', help='测试单个图片 (指定图片路径)')
    parser.add_argument('--with-notes', action='store_true',
                        help='使用PPT备注信息（需要先运行extract_ppt_notes.py）')
    parser.add_argument('--prompt-version', default='1.0',
                        help='Prompt版本 (1.0或1.1，默认1.0)')

    args = parser.parse_args()

    # 创建执行器
    executor = TestExecutor(
        args.api_key,
        args.base_dir,
        with_notes=args.with_notes,
        prompt_version=args.prompt_version
    )

    # 执行测试
    if args.single:
        executor.run_single_test(Path(args.single))
    else:
        executor.run_batch_test(args.doc_type, args.limit)


if __name__ == "__main__":
    main()
