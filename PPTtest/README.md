# PPT讲稿生成Prompt测试项目

## 项目目标
测试qwen-vl模型在企业培训场景下，基于视觉理解生成PPT讲稿的效果。

## 文件说明

### 核心文件
- `Prompt1.0` - 当前测试的prompt版本
- `test_plan.md` - 测试计划和维度设计
- `test_template.md` - 单个测试用例模板
- `test_results_summary.md` - 测试结果汇总模板
- `README.md` - 项目说明文档

### 测试数据目录（待创建）
```
test_data/
├── ppt/          # PPT测试文件
├── pdf/          # PDF测试文件
├── word/         # Word测试文件
└── images/       # 转换后的图片文件
```

### 测试结果目录（待创建）
```
test_results/
├── TC-001.md     # 测试用例1结果
├── TC-002.md     # 测试用例2结果
└── ...
```

## 测试流程

### 第一步：准备测试数据
1. 收集3-5个不同类型的企业培训PPT
2. 确保覆盖不同页面类型（首页、目录、数据页等）
3. 按复杂度分类存放

### 第二步：执行测试
1. 将文档每一页转为图片
2. 使用qwen-vl + Prompt1.0生成讲稿
3. 使用`test_template.md`记录每个测试用例
4. 保存到`test_results/`目录

### 第三步：评估打分
对每个测试用例进行5个维度的评分：
- 信息完整性
- 准确性
- 口语化程度
- 逻辑连贯性
- 页面功能识别

### 第四步：汇总分析
1. 填写`test_results_summary.md`
2. 统计各维度得分
3. 识别高频问题
4. 提出优化建议

## 评估标准

### 通过标准
- 总分 ≥ 20/25
- 单项得分 ≥ 3/5
- 字数符合要求（核心页≤200字，过渡页≤60字）

### 优秀标准
- 总分 ≥ 23/25
- 所有单项 ≥ 4/5
- 无明显问题

# PPT讲稿生成Prompt测试项目

## 项目目标
测试qwen-vl模型在企业培训场景下，基于视觉理解和PPT备注信息生成讲稿的效果。

## ⭐ 新功能：支持PPT备注信息

系统现在支持两种测试模式：
1. **仅图片模式**（Prompt 1.0）- 只基于PPT页面图片生成讲稿
2. **图片+备注模式**（Prompt 1.1）- 结合图片和备注信息生成更完整的讲稿 ⭐ 推荐

详细说明请查看：`usage_guide.md` 和 `notes_integration_plan.md`

## 快速开始

### 1. 安装依赖
```bash
./install_dependencies.sh
```

### 2. 准备数据
```bash
./run_test.sh
```
选择：
- **选项1**：提取PPT备注信息
- **选项2**：转换文档为图片

### 3. 执行测试
继续使用 `./run_test.sh`，选择：
- **选项9**：测试所有文档（使用备注信息）⭐ 推荐
- 其他选项：根据需要选择

### 4. 查看和评估结果
```bash
# 查看测试结果
ls -lh test_results/

# 打开测试用例文件，填写评估信息
# 填写：页面类型、复杂度、5维度评分、问题记录
```

## 两种测试模式对比

| 特性 | 仅图片模式 | 图片+备注模式 ⭐ |
|------|-----------|----------------|
| Prompt版本 | 1.0 | 1.1 |
| 输入信息 | 仅图片 | 图片 + 备注 |
| 适用场景 | 无备注PPT | 有备注PPT |
| 讲稿完整度 | 基础 | 更完整 |
| 使用命令 | `--prompt-version 1.0` | `--with-notes --prompt-version 1.1` |

## 命令示例

```bash
# 激活虚拟环境
source venv/bin/activate

# 提取PPT备注
python3 extract_ppt_notes.py re-演讲PPT.pptx

# 测试单张图片（仅图片模式）
python3 test_executor.py --api-key "xxx" --single images/pdf/page_001.png

# 测试单张图片（图片+备注模式）
python3 test_executor.py --api-key "xxx" --single images/ppt/page_001.png --with-notes --prompt-version 1.1

# 批量测试（使用备注）
python3 test_executor.py --api-key "xxx" --with-notes --prompt-version 1.1 --limit 5
```

## 核心文件说明

### 配置文件
- `API.env` - 阿里云API配置（已配置）
- `Prompt1.0` - 当前测试的prompt版本

### 测试文档
- `re-演讲PPT.pptx` - PPT测试文件
- `re-演讲PPT.pdf` - PDF测试文件
- `国家电力投资集团有限公司详细介绍.docx` - Word测试文件

### 脚本工具
- `install_dependencies.sh` - 一键安装所有依赖
- `quick_start.sh` - 一键转换文档为图片
- `run_test.sh` - 一键执行测试（交互式菜单）
- `convert_to_images.py` - 文档转图片工具
- `qwen_vl_client.py` - 通义千问VL模型客户端
- `test_executor.py` - 测试执行器

### 文档
- `README.md` - 项目说明（本文件）
- `api_integration_spec.md` - API接入规范
- `test_plan.md` - 测试计划
- `test_execution_guide.md` - 详细测试执行指南
- `test_template.md` - 测试用例模板
- `test_results_summary.md` - 测试结果汇总模板

## 目录结构

```
PPTtest/
├── API.env                      # API配置
├── Prompt1.0                    # Prompt版本1.0
├── README.md                    # 项目说明
├── api_integration_spec.md      # API接入规范
├── test_plan.md                 # 测试计划
├── test_execution_guide.md      # 测试执行指南
├── test_template.md             # 测试用例模板
├── test_results_summary.md      # 结果汇总模板
├── install_dependencies.sh      # 依赖安装脚本
├── quick_start.sh               # 快速开始脚本
├── run_test.sh                  # 测试执行脚本
├── convert_to_images.py         # 文档转图片工具
├── qwen_vl_client.py           # API客户端
├── test_executor.py            # 测试执行器
├── re-演讲PPT.pptx             # 测试PPT
├── re-演讲PPT.pdf              # 测试PDF
├── 国家电力投资集团有限公司详细介绍.docx  # 测试Word
├── images/                      # 转换后的图片
│   ├── pdf/
│   ├── ppt/
│   └── word/
└── test_results/                # 测试结果
    ├── TC-001_PDF_page_001.md
    ├── TC-002_PDF_page_002.md
    └── ...
```

## 常见问题

**Q: 如何只测试几张图片？**
```bash
# 方式1: 使用限制参数
python3 test_executor.py --api-key "your-key" --limit 5

# 方式2: 测试单张图片
python3 test_executor.py --api-key "your-key" --single images/pdf/page_001.png
```

**Q: 如何查看API调用日志？**
测试执行器会在控制台输出详细日志，包括响应时间、Token使用量等

**Q: 转换失败怎么办？**
检查是否安装了LibreOffice和Poppler：
```bash
which soffice  # 应该输出路径
which pdftoppm # 应该输出路径
```

**Q: API调用失败怎么办？**
1. 检查API Key是否正确
2. 检查网络连接
3. 查看错误信息中的request_id，联系技术支持

## 下一步行动

### 立即开始
- [x] 创建测试数据目录结构
- [x] 收集测试文档
- [x] 准备文档转图片工具
- [x] 编写API接入代码
- [ ] 安装依赖
- [ ] 转换文档为图片
- [ ] 执行第一轮测试

### 测试执行
- [ ] 完成第一轮测试（至少10个页面）
- [ ] 填写测试用例评估信息
- [ ] 汇总初步结果

### 迭代优化
- [ ] 根据测试结果优化prompt
- [ ] 创建Prompt2.0版本
- [ ] 进行对比测试
