# Stitch 完整提示词 - PPT 讲稿生成功能原型

> 复制以下完整提示词到 stitch.withgoogle.com，一次性生成所有 8 个界面

---

Design a complete set of 8 modal dialog screens for a PPT script generation feature in a digital human video platform. All screens share the same visual system and should feel like one cohesive product.

## GLOBAL DESIGN SYSTEM (Apply to ALL screens)

### Visual Style
**Vibrant & Block-based** — Modern, professional SaaS aesthetic with bold colors and clean geometry.

### Typography
- Font family: **Plus Jakarta Sans** (Google Fonts)
- Import: `@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');`
- Heading (H2): 18px, font-weight 600 (semibold)
- Body text: 14px, font-weight 400 (regular)
- Small text: 12px, font-weight 400
- Line height: 1.6 for body, 1.3 for headings

### Color Palette (Use EXACT hex values)
- **Primary**: #6366F1 (indigo) — main brand color
- **Secondary**: #818CF8 (light indigo) — accents
- **CTA**: #10B981 (emerald) — action buttons
- **Background**: #F5F3FF (very light violet) — page background
- **Text**: #1E1B4B (deep indigo) — primary text
- **Text Muted**: #475569 (slate) — secondary text
- **Border**: #E5E7EB (gray) — borders and dividers
- **Error**: #EF4444 (red) — error states
- **Warning**: #F59E0B (amber) — warnings
- **Success**: #10B981 (emerald) — success states

### Spacing & Effects
- Modal border-radius: 12px
- Card border-radius: 8px
- Input/button border-radius: 6px
- Modal shadow: `0 8px 32px rgba(0,0,0,0.2)`
- Card shadow: `0 4px 12px rgba(0,0,0,0.1)`
- Transitions: 200ms ease-out for colors, 150ms for micro-interactions

### Common Components (Reuse across all screens)

**Modal Container**:
- Centered on screen with semi-transparent backdrop: `rgba(0,0,0,0.5)`
- White background, 12px border-radius, shadow as specified above
- NO close button (X) — users cannot dismiss by clicking backdrop or pressing ESC

**Buttons**:
- Primary (CTA): #10B981 background, white text, 8px 24px padding, 6px border-radius, hover: darken 10%
- Secondary (Cancel): white background, #E5E7EB border 1px, #1E1B4B text, same padding/radius, hover: #F9FAFB background
- Disabled: #D1D5DB background, #9CA3AF text, cursor not-allowed

**Form Inputs**:
- Height: 40px, border: 1px #D1D5DB, border-radius: 6px, padding: 8px 12px
- Text: 14px #1E1B4B, placeholder: #94A3B8
- Focus state: border #6366F1, ring 2px #C7D2FE (indigo-200)
- Hover: border #818CF8

**Labels**:
- 14px, font-weight 500, #1E1B4B
- Required asterisk: #EF4444

---

## SCREEN 1: Scene Config Modal (Default State)

**Layout**: 600px wide, ~520px height (auto), padding 24px

**Header**:
- Title: "配置讲稿生成参数" (18px semibold, #1E1B4B)
- Bottom border: 1px #E5E7EB, padding-bottom: 16px

**Body** (24px padding):
1. **File Info Card** — #FAFAFA background, 8px border-radius, 12px padding, 12px margin-bottom
   - Three rows, each with label (left, #475569) and value (right, #1E1B4B, font-weight 500):
     - "文件名: 课程讲义.pptx"
     - "文件大小: 2.3 MB"
     - "页数: 15 页"

2. **Form Field: 使用场景 *** — 20px margin-bottom
   - Label with red asterisk
   - Dropdown select: placeholder "请选择使用场景", chevron-down icon on right

3. **Form Field: 面向人群 *** — 20px margin-bottom
   - Label with red asterisk
   - Text input: placeholder "如：高中生、企业管理层、技术开发者"
   - Character counter below: "0/50" (12px, #94A3B8, right-aligned, 4px margin-top)

4. **Form Field: 输出语言 ***
   - Label with red asterisk
   - Two radio buttons horizontal: "中文" (selected, #6366F1) and "英文" (unselected), 24px gap

**Footer** (16px 24px padding, top border 1px #E5E7EB):
- Left: "预计消耗：150 算力" (14px, #475569)
- Right: Two buttons — "取消" (secondary) and "开始生成" (primary CTA)

---

## SCREEN 2: Scene Config Modal (Custom Scene Expanded)

**Same as Screen 1**, but with these changes:
- Dropdown "使用场景" now shows "自定义" as selected value
- **NEW field appears below** with smooth expand animation:
  - Label: "自定义场景描述 *"
  - Text input: placeholder "请描述使用场景，如：面向高中生的物理课程"
  - Character counter: "0/100" (12px, #94A3B8, right-aligned)
- Modal height increases to fit the new field (~580px)

---

## SCREEN 3: Scene Config Modal (Insufficient Credits)

**Same as Screen 1**, but with these changes:
- All form fields are filled:
  - Dropdown: "K12 教育"
  - Audience input: "高中生"
  - Language: "中文" selected
- **Footer left side**:
  - Error text: "算力不足，当前余额：100，需要：150" (14px, #EF4444, font-weight 500)
  - Below error: "充值" link (14px, #6366F1, underline, cursor pointer)
- **"开始生成" button**: Disabled state (#D1D5DB background, #9CA3AF text, cursor not-allowed)

---

## SCREEN 4: Scene Config Modal (File Page Limit Exceeded)

**Same as Screen 1**, but with these changes:
- **File Info Card**:
  - File name: "大型课件.pptx"
  - File size: "8.5 MB"
  - Page count: "52 页" — displayed in **#EF4444 (red), font-weight 500**
  - **Error banner below** (8px margin-top):
    - Background: #FEF2F2, border-radius: 4px, padding: 8px 12px
    - Warning icon (⚠️ or SVG) + text: "文件超过 50 页限制，请重新选择" (14px, #EF4444)
- **"开始生成" button**: Disabled state

---

## SCREEN 5: Progress Modal (Parsing In Progress)

**Layout**: 700px wide, 500px fixed height

**Top Section** (150px fixed height, 24px padding, bottom border 1px #E5E7EB):
- Title: "正在生成讲稿..." (18px semibold, #1E1B4B), 16px margin-bottom
- **Progress bar**:
  - Track: full width, 8px height, #E5E7EB background, 4px border-radius
  - Fill: 46.7% width, linear-gradient(90deg, #6366F1, #818CF8), 4px border-radius, subtle pulse animation (opacity 1 ↔ 0.8, 2s loop)
  - 12px margin-bottom
- **Progress details** (one line, 14px, #475569, items separated by " | "):
  - "第 7/15 页"
  - "预计剩余：约 3 分钟"
  - "已消耗算力：70 / 150"

**Bottom Section** (remaining ~350px, scrollable):
- Container: #FAFAFA background, 1px #E5E7EB border, 8px border-radius, 16px padding
- **Content** (scrollable, auto-scroll to latest):
  - **Page 1** (completed):
    - Header: "【第 1 页】" (15px, font-weight 600, #1E1B4B, 16px margin-top first/8px others)
    - Text: "大家好，今天我们来学习**牛顿第一定律**。这个定律是经典力学的基础，它告诉我们：一个物体如果不受外力作用，将保持静止状态或匀速直线运动状态。这就是我们常说的**惯性**定律。" (14px, #334155, line-height 1.8, 16px margin-bottom)
      - **Key point highlighting**: Words in bold (牛顿第一定律, 惯性) should have **yellow highlight background** (#FEF3C7 or #FFFBEB), slightly rounded (2px border-radius), 2px horizontal padding, to look like highlighter marker effect
  - **Page 2** (completed):
    - Header: "【第 2 页】"
    - Text: "让我们通过一个经典**实验**来理解惯性。想象一下，你在公交车上站着，当公交车突然刹车时，你的身体会向前倾。这就是因为你的身体具有**惯性**，倾向于保持原来的运动状态。" (with yellow highlights on key terms)
  - **Page 3-6**: Similar format with different physics content, each with 2-3 highlighted key terms
  - **Page 4** (failed):
    - Header: "【第 4 页】"
    - Error box: #FFF7ED background, #F59E0B text, 12px padding, 6px border-radius, 8px -12px margin (negative horizontal to stand out)
    - Text: "⚠️ 解析超时，已跳过"
  - **Page 7** (current, generating):
    - Entire block: #EFF6FF background, 12px padding, 6px border-radius, 8px -12px margin
    - Header: "【第 7 页】"
    - Text: "接下来我们讨论摩擦力。摩擦力是阻碍物体相对运动的力..." (partial text)
    - Blinking cursor: 2px wide, 16px tall, #6366F1, vertical-align text-bottom, blink animation (opacity 1 ↔ 0, 0.8s loop)

---

## SCREEN 6: Progress Modal (Parsing Complete)

**Same as Screen 5**, but with these changes:
- **Title**: "✓ 解析完成" with green checkmark icon (#10B981)
- **Progress bar**: 100% filled, #10B981 color (emerald, no pulse animation)
- **Progress details**:
  - "已完成 15/15 页"
  - "总耗时：5 分 23 秒"
  - "消耗算力：150"
- **Below progress details** (if applicable): "3 页解析失败已跳过" (14px, #D97706, 8px margin-top)
- **Script area**: Shows all completed pages (scrollable)
- **Bottom of modal**: Centered text "正在填充讲稿到各片段..." (14px, #94A3B8, 16px margin-top)

---

## SCREEN 7: Progress Modal (Network Disconnected)

**Same as Screen 5**, but with these changes:
- **Title**: "⚠️ 网络连接中断" with amber warning icon (#F59E0B)
- **Progress bar**: Frozen at 46.7%, #6366F1 color (no animation)
- **Below progress bar**: "后台继续解析中，已自动保存草稿" (14px, #D97706, centered, 8px margin-top)
- **Script area**: Shows pages 1-6 (already generated)
- **Bottom of modal** (16px 24px padding):
  - Two buttons centered, 12px gap:
    - "从断点继续" — primary CTA (#10B981)
    - "关闭" — secondary (white + border)

---

## SCREEN 8: Progress Modal (Total Failure)

**Same as Screen 5**, but with these changes:
- **Title**: "⚠️ 解析失败" with red error icon (#EF4444)
- **No progress bar visible**
- **Error message** (centered, 24px margin-top):
  - "所有页面解析失败，请检查文件内容或稍后重试" (14px, #EF4444)
  - Below: "已消耗算力：0（失败页不计费）" (14px, #475569, 8px margin-top)
- **Script area**: Empty or shows large centered error illustration/icon
- **Bottom of modal** (16px 24px padding):
  - Single centered button: "关闭" — primary CTA (#10B981, white text, 8px 24px padding)

---

## LAYOUT INSTRUCTIONS

- Desktop viewport: 1440×900
- All modals centered on screen
- Backdrop: semi-transparent dark overlay (rgba(0,0,0,0.5)) covering entire viewport
- Background behind modals: hint at a blurred video editing interface (optional, can be simple gray)
- Ensure consistent spacing, colors, and typography across ALL 8 screens
- Use the EXACT color hex values specified in the Global Design System
- All text should use Plus Jakarta Sans font
- Maintain visual hierarchy: titles bold, body regular, muted text lighter

---

**CRITICAL**: All 8 screens must look like they belong to the same product. Use the exact same button styles, input styles, colors, spacing, and typography throughout. The only differences between screens should be the specific content and states described above.
