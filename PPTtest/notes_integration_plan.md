# PPT备注信息整合方案

## 需求说明

除了对PPT页面图片进行视觉理解，还需要结合PPT的备注（Notes）信息进行解析和整合，生成更完整的讲稿。

## 实现方案

### 1. 备注提取

使用 `python-pptx` 库从PPT文件中提取每一页的备注信息：

```python
from pptx import Presentation

prs = Presentation("file.pptx")
for i, slide in enumerate(prs.slides, 1):
    notes_text = slide.notes_slide.notes_text_frame.text
    print(f"第{i}页备注: {notes_text}")
```

### 2. 数据结构

备注信息保存为JSON格式：

```json
{
  "1": "这是第1页的备注内容...",
  "2": "这是第2页的备注内容...",
  "3": ""
}
```

### 3. Prompt更新

更新Prompt，让模型知道如何结合备注信息：

**原Prompt**：只基于图片生成讲稿

**新Prompt**：基于图片 + 备注信息生成讲稿

新增说明：
- 如果提供了备注信息，需要将备注内容整合到讲稿中
- 备注信息作为补充说明，不是替代图片内容
- 优先使用图片中的核心信息，备注作为扩展

### 4. API调用更新

调用qwen-vl时，将备注信息作为额外的文本输入：

```python
messages = [
    {
        "role": "user",
        "content": [
            {"image": "图片base64"},
            {"text": f"{prompt}\n\n【页面备注】\n{notes_text}"}
        ]
    }
]
```

### 5. 测试流程更新

```
1. 提取PPT备注 → notes.json
2. 转换PPT为图片 → images/
3. 调用API时同时传入图片和对应页码的备注
4. 生成整合后的讲稿
```

## 工作流程

### 步骤1: 提取备注
```bash
python extract_ppt_notes.py re-演讲PPT.pptx
# 输出: re-演讲PPT_notes.json
```

### 步骤2: 转换图片
```bash
python convert_to_images.py re-演讲PPT.pptx images/ppt/
```

### 步骤3: 执行测试（自动读取备注）
```bash
python test_executor.py --api-key "xxx" --with-notes
```

## 优势

1. **信息更完整**：结合视觉信息和文字备注
2. **讲稿更准确**：备注可以提供图片中看不到的背景信息
3. **灵活性高**：可以选择是否使用备注信息
4. **向后兼容**：没有备注的PPT仍然可以正常处理

## 注意事项

1. **备注质量**：备注内容的质量直接影响生成效果
2. **信息冗余**：避免备注和图片内容重复
3. **字数控制**：整合备注后仍需控制在200字以内
4. **优先级**：图片内容优先，备注作为补充
