# PPT讲稿生成测试系统 - 完整使用指南

## 系统概述

本系统用于测试通义千问VL模型在企业培训场景下生成PPT讲稿的效果，支持：
- ✅ PPT/PDF/Word文档转图片
- ✅ 提取PPT备注信息
- ✅ 结合图片和备注生成讲稿
- ✅ 自动化测试执行
- ✅ 结构化结果记录
- ✅ 多维度评估体系

## 快速开始（3步）

### 第1步：安装依赖
```bash
./install_dependencies.sh
```

这会安装：
- LibreOffice（PPT/Word转PDF）
- Poppler（PDF转图片）
- Python虚拟环境和依赖包（dashscope、pdf2image、python-pptx等）

### 第2步：准备数据
```bash
./run_test.sh
```

选择选项：
- **选项1**：提取PPT备注信息（生成 `*_notes.json`）
- **选项2**：转换文档为图片（生成 `images/` 目录）

### 第3步：执行测试
继续使用 `./run_test.sh`，选择测试选项：
- **选项3**：测试单个图片
- **选项4-6**：批量测试特定文档类型
- **选项7-8**：测试所有文档
- **选项9**：测试所有文档（使用备注信息）⭐ 推荐

## 两种测试模式

### 模式1：仅图片模式（Prompt 1.0）
只基于PPT页面图片生成讲稿，不使用备注信息。

**使用场景**：
- PPT没有备注
- 想测试纯视觉理解能力
- 对比测试基准

**命令示例**：
```bash
source venv/bin/activate
python3 test_executor.py --api-key "your-key" --limit 5
```

### 模式2：图片+备注模式（Prompt 1.1）⭐ 推荐
结合PPT页面图片和备注信息生成讲稿。

**使用场景**：
- PPT有备注信息
- 需要更完整的讲稿
- 备注包含补充说明

**命令示例**：
```bash
source venv/bin/activate
python3 test_executor.py --api-key "your-key" --with-notes --prompt-version 1.1 --limit 5
```

## 详细工作流程

### 1. 提取PPT备注
```bash
# 方式1：使用run_test.sh（推荐）
./run_test.sh  # 选择选项1

# 方式2：直接运行脚本
source venv/bin/activate
python3 extract_ppt_notes.py re-演讲PPT.pptx
```

**输出**：`re-演讲PPT_notes.json`

**JSON格式**：
```json
{
  "1": "第1页的备注内容...",
  "2": "第2页的备注内容...",
  "3": ""
}
```

### 2. 转换文档为图片
```bash
./run_test.sh  # 选择选项2
```

**输出目录结构**：
```
images/
├── pdf/
│   ├── page_001.png
│   ├── page_002.png
│   └── ...
├── ppt/
│   ├── page_001.png
│   └── ...
└── word/
    ├── page_001.png
    └── ...
```

### 3. 执行测试

#### 快速验证（5张图片）
```bash
./run_test.sh  # 选择选项7或9
```

#### 完整测试（所有图片）
```bash
./run_test.sh  # 选择选项8
```

#### 使用备注信息测试（推荐）
```bash
./run_test.sh  # 选择选项9
```

### 4. 查看测试结果
```bash
# 列出所有测试用例
ls -lh test_results/

# 查看单个测试用例
cat test_results/TC-001_PDF_page_001.md
```

### 5. 填写评估信息

打开 `test_results/TC-*.md` 文件，填写：

#### 必填项
- **页面类型**：首页/目录/核心论证/数据支撑/案例/总结/过渡
- **复杂度**：简单/中等/复杂
- **页面内容描述**：主要元素、图表类型、文字量
- **预期输出要点**：这一页应该讲什么（3个要点）

#### 评分项（1-5分）
| 维度 | 评分标准 |
|------|----------|
| 信息完整性 | 是否提取了所有核心信息 |
| 准确性 | 对图表/数据的解读是否正确 |
| 口语化程度 | 是否适合口头表达 |
| 逻辑连贯性 | 段落衔接是否自然 |
| 页面功能识别 | 是否正确识别页面类型 |

#### 通过标准
- 总分 ≥ 20/25
- 单项得分 ≥ 3/5
- 字数符合要求（核心页≤200字，过渡页≤60字）

### 6. 汇总分析

填写 `test_results_summary.md`：
- 统计各维度平均分
- 按文档类型/页面类型/复杂度分组统计
- 识别高频问题
- 提出Prompt优化建议

## 命令行参数说明

### test_executor.py 参数

```bash
python3 test_executor.py [参数]

必需参数：
  --api-key KEY          阿里云API Key

可选参数：
  --base-dir DIR         项目根目录（默认：当前目录）
  --doc-type TYPE        文档类型：pdf/ppt/word
  --limit N              限制测试数量
  --single PATH          测试单个图片
  --with-notes           使用PPT备注信息
  --prompt-version VER   Prompt版本：1.0或1.1（默认：1.0）
```

### 使用示例

```bash
# 测试单张图片
python3 test_executor.py --api-key "xxx" --single images/pdf/page_001.png

# 测试PDF文档（前5张）
python3 test_executor.py --api-key "xxx" --doc-type pdf --limit 5

# 测试所有文档（使用备注）
python3 test_executor.py --api-key "xxx" --with-notes --prompt-version 1.1

# 测试PPT文档（使用备注）
python3 test_executor.py --api-key "xxx" --doc-type ppt --with-notes --prompt-version 1.1
```

## Prompt版本对比

### Prompt 1.0（仅图片）
- 只基于图片内容生成讲稿
- 适合没有备注的PPT
- 测试纯视觉理解能力

### Prompt 1.1（图片+备注）⭐ 推荐
- 结合图片和备注信息
- 备注作为补充说明
- 生成更完整的讲稿
- 新增第3条：备注信息整合

**关键差异**：
```
3、备注信息整合：如果提供了【页面备注】信息，需要将备注内容
合理整合到讲稿中。备注信息作为补充说明和背景信息，帮助完善
讲解内容，但不应替代图片中的核心信息。优先使用图片中的视觉
信息，备注作为扩展和深化。
```

## 文件说明

### 配置文件
- `API.env` - 阿里云API配置
- `Prompt1.0` - 仅图片模式的Prompt
- `Prompt1.1` - 图片+备注模式的Prompt

### 测试文档
- `re-演讲PPT.pptx` - PPT测试文件
- `re-演讲PPT.pdf` - PDF测试文件
- `国家电力投资集团有限公司详细介绍.docx` - Word测试文件

### 核心脚本
- `install_dependencies.sh` - 依赖安装
- `run_test.sh` - 交互式测试菜单
- `extract_ppt_notes.py` - 提取PPT备注
- `convert_to_images.py` - 文档转图片
- `qwen_vl_client.py` - API客户端
- `test_executor.py` - 测试执行器

### 文档
- `README.md` - 项目说明
- `usage_guide.md` - 本使用指南
- `api_integration_spec.md` - API接入规范
- `notes_integration_plan.md` - 备注整合方案
- `test_execution_guide.md` - 测试执行指南

## 常见问题

### Q1: 如何只测试有备注的页面？
A: 先提取备注，查看 `*_notes.json` 文件，找出有备注的页码，然后单独测试这些页面。

### Q2: 备注信息如何影响生成结果？
A: 备注信息会附加到Prompt中，格式为：
```
[原Prompt内容]

【页面备注】
[备注文本]
```

### Q3: 如何对比两种模式的效果？
A: 对同一张图片分别运行两次测试：
```bash
# 模式1：仅图片
python3 test_executor.py --api-key "xxx" --single images/ppt/page_001.png

# 模式2：图片+备注
python3 test_executor.py --api-key "xxx" --single images/ppt/page_001.png --with-notes --prompt-version 1.1
```

### Q4: 如何查看API调用日志？
A: 测试执行器会在控制台输出详细日志，包括：
- 请求时间
- 响应时间
- Token使用量
- 是否使用备注
- 错误信息

### Q5: 虚拟环境在哪里？
A: 在项目根目录的 `venv/` 文件夹中。激活方式：
```bash
source venv/bin/activate
```

### Q6: 如何更新依赖？
A: 激活虚拟环境后更新：
```bash
source venv/bin/activate
pip install --upgrade dashscope pdf2image python-pptx
```

## 最佳实践

### 1. 测试流程建议
1. 先提取备注（选项1）
2. 转换文档（选项2）
3. 快速验证5张图片（选项9）
4. 检查结果，调整Prompt
5. 完整测试（选项8或9）

### 2. 评分建议
- 保持评分标准一致
- 先测试2-3个用例校准标准
- 记录典型案例作为参考
- 定期回顾评分标准

### 3. 问题记录建议
- 具体描述问题（不要只写"不好"）
- 记录期望输出
- 标注问题严重程度
- 提出改进方向

### 4. Prompt优化建议
- 基于高频问题优化
- 保留有效的指令
- 测试新Prompt效果
- 进行AB对比测试

## 下一步计划

### 短期（1-2天）
- [ ] 完成第一轮测试（10-15个用例）
- [ ] 填写所有评估信息
- [ ] 汇总测试结果
- [ ] 识别主要问题

### 中期（3-5天）
- [ ] 优化Prompt（创建2.0版本）
- [ ] 进行对比测试
- [ ] 调整评分标准
- [ ] 扩大测试样本

### 长期（1-2周）
- [ ] 建立测试基准
- [ ] 自动化评估流程
- [ ] 持续优化Prompt
- [ ] 形成最佳实践文档

## 技术支持

遇到问题时：
1. 查看控制台错误信息
2. 检查 `test_results/` 中的错误记录
3. 查看API文档：`api_integration_spec.md`
4. 查看备注整合方案：`notes_integration_plan.md`

## 总结

本系统提供了完整的PPT讲稿生成测试框架，支持：
- ✅ 两种测试模式（仅图片 / 图片+备注）
- ✅ 自动化测试执行
- ✅ 结构化结果记录
- ✅ 多维度评估体系
- ✅ 灵活的命令行参数

**推荐使用模式2（图片+备注）**，可以生成更完整、更准确的讲稿。

开始测试：`./run_test.sh` 选择选项9！
