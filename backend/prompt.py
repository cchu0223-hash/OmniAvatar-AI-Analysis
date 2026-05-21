"""
Prompt 模板 — 基于 Prompt1.2，动态注入 config 参数
"""

BASE_PROMPT = """请担任PPT演讲撰稿专家，将单页PPT转化为适合口头讲解的演讲稿。

【核心约束 - 必须严格遵守】
- 总字数硬性上限：{word_limit}字（过渡页/目录页≤50字），超出即为不合格
- 结构固定为三段：第一段占总字数约30%（核心论点），第二段约55%（关键内容），第三段约15%（过渡衔接）
- 只描述页面中实际可见的内容，严禁推测或补充页面中不存在的信息

【内容要求】
1. 核心信息：识别并说明该页最重要的1-2个核心观点，不展开次要细节
2. 关键元素：数字/数据必须准确引用；图表只说结论不列举细节；Before/After对比只说核心变化点
3. 备注整合：若提供【页面备注】，提取其中最有价值的1-2个补充信息融入讲稿，不照抄备注
4. 页面适配：目录页/过渡页直接点明主题即可，无需展开；所有页面均不需要问候语，直接进入内容
5. 衔接：最后一句必须自然引出下一页内容
6. 开头禁止：严禁用"今天我们来讲""接下来我们看""本页介绍""下面来看""这一页讲的是"等元描述句开头；第一句必须直接陈述核心观点或关键数据

【场景与风格】
{scene_instruction}
{style_instruction}
{interactivity_instruction}
{audience_instruction}

【语言要求】
{language_instruction}

【表达要求】
- 口语化：使用"我们""大家"，避免"该""其""依托""进行"等书面语
- 重点突出：用"特别要说的是""值得关注的是"等语气词强调核心数据
- 说完即止：达到字数上限立刻停止，不重复、不展开、不总结

【输出格式】
直接输出纯文本讲稿，无任何标题、符号、解析说明。{notes_instruction}"""

BASE_PROMPT_EN = """You are a professional PPT speech script writer. Convert this single PPT slide into a spoken presentation script.

[HARD CONSTRAINTS]
- Total word limit: {word_limit} words (transition/agenda slides ≤ 40 words). Stop immediately when limit is reached.
- Fixed 3-paragraph structure: Para 1 (~30% of limit, core argument), Para 2 (~55%, key content), Para 3 (~15%, transition)
- Only describe content actually visible on the slide. Never speculate or add information not present.

[CONTENT RULES]
1. Core message: Identify and explain the 1-2 most important points on this slide, skip minor details
2. Key elements: Quote numbers/data accurately; for charts state only the conclusion; for Before/After comparisons state only the core change
3. Notes integration: If [SLIDE NOTES] are provided, extract 1-2 most valuable insights to weave in naturally
4. Slide type: For agenda/transition slides, simply state the topic — no elaboration needed; no greetings on any slide
5. Transition: The last sentence must naturally lead into the next slide
6. Opening ban: Never start with meta-phrases like "In this slide we'll cover...", "Today we're going to look at...", "This page introduces..."; the first sentence must directly state a key point or data

[SCENE & STYLE]
{scene_instruction}
{style_instruction}
{interactivity_instruction}
{audience_instruction}

[EXPRESSION]
- Conversational: Use "we" and "you", avoid overly formal phrasing
- Emphasis: Use phrases like "Worth noting is..." or "Particularly important here..." to highlight key data
- Stop when done: Hit the word limit and stop — no repetition, no expansion, no summary

[OUTPUT FORMAT]
Output plain text script only. No headings, symbols, or meta-commentary.{notes_instruction}"""

# ── 场景指令映射 ────────────────────────────────────────────────

SCENE_MAP = {
    "课堂教学": "场景：课堂教学。语言生动，多用比喻和举例，降低理解难度，适合学生听讲。",
    "商务演示": "场景：商务演示。逻辑清晰，突出价值点和业务收益，适合决策者快速理解。",
    "员工培训": "场景：员工培训。步骤明确，便于记忆和执行，强调操作要点。",
    "演讲报告": "场景：演讲报告。开门见山，结构紧凑，适合正式场合演讲。",
    "不限": "场景：通用。保持自然流畅的口语风格。",
}

STYLE_MAP = {
    "轻松通俗": "风格：轻松通俗。用日常语言表达，避免专业术语，让听众轻松理解。",
    "专业严谨": "风格：专业严谨。使用准确的专业表达，逻辑严密，体现权威性。",
    "生动故事": "风格：生动故事。用叙事方式展开，加入具体场景和案例，增强代入感。",
    "简洁精炼": "风格：简洁精炼。每句话直击要点，去除冗余，让听众快速抓住核心。",
}

INTERACTIVITY_MAP = {
    "纯讲授": "互动性：纯讲授。直接陈述内容，不需要提问或互动设计。",
    "适当互动": "互动性：适当互动。适当加入问句或互动引导，如'大家有没有...''你们觉得...'，鼓励听众思考。",
    "高度互动": "互动性：高度互动。大量使用互动句式，设计参与环节，如举手、提问、小测验等。",
}

LANGUAGE_MAP = {
    "中文": "使用中文输出，表达自然流畅。",
    "英文": "Please output in English. Use natural spoken language suitable for oral presentation.",
    "中英混合": "主要使用中文，专业术语和关键概念可保留英文原文，整体以中文为主。",
}

SCENE_MAP_EN = {
    "课堂教学": "Scene: Classroom teaching. Use vivid language, analogies and examples to aid understanding.",
    "商务演示": "Scene: Business presentation. Be logical, highlight value and business benefits for decision-makers.",
    "员工培训": "Scene: Employee training. Be step-by-step and easy to remember, emphasize actionable points.",
    "演讲报告": "Scene: Formal speech. Get to the point immediately, tight structure, suitable for formal occasions.",
    "不限": "Scene: General. Keep a natural, conversational tone.",
}

STYLE_MAP_EN = {
    "轻松通俗": "Style: Casual and accessible. Use everyday language, avoid jargon.",
    "专业严谨": "Style: Professional and rigorous. Use precise terminology, tight logic, authoritative tone.",
    "生动故事": "Style: Narrative storytelling. Use specific scenarios and cases to draw the audience in.",
    "简洁精炼": "Style: Concise and punchy. Every sentence hits the key point, no filler.",
}

INTERACTIVITY_MAP_EN = {
    "纯讲授": "Interactivity: Pure lecture. State content directly, no questions or interaction needed.",
    "适当互动": "Interactivity: Moderate interaction. Add occasional questions like 'Have you ever...' or 'What do you think...' to engage the audience.",
    "高度互动": "Interactivity: Highly interactive. Use lots of interactive phrasing, design participation moments like show-of-hands or mini-quizzes.",
}

SYSTEM_MSG_MAP = {
    "中文": "你是专业PPT演讲撰稿人，只能用中文输出讲稿，不得使用其他语言。严格控制字数，达到上限立即停止。",
    "英文": "You are a professional speech script writer. You MUST write the entire script in English only. Do NOT use Chinese under any circumstances. Strictly respect the word limit — stop immediately once reached.",
    "中英混合": "你是专业PPT演讲撰稿人，主要用中文输出，专业术语可保留英文原文。严格控制字数，达到上限立即停止。",
}

# 数学/公式符号集合，命中则判定为公式页
_FORMULA_SYMBOLS = set("∫∑∏∂∇∞±×÷≠≤≥≈∈∉⊂⊃∪∩∀∃√∧∨¬→↔αβγδεζηθλμνξπρστφχψω")

WORDS_PER_MIN_ZH = 150  # 中文口语语速（字/分钟）
WORDS_PER_MIN_EN = 130  # 英文口语语速（词/分钟）
FORMULA_RELAX = 1.4     # 公式页放宽倍数
DEFAULT_WORD_LIMIT_ZH = 180
DEFAULT_WORD_LIMIT_EN = 150


def is_formula_page(notes_text: str) -> bool:
    """备注中含数学符号则判定为公式页"""
    if not notes_text:
        return False
    return any(ch in _FORMULA_SYMBOLS for ch in notes_text)


def calc_word_limit(config: dict, page_count: int, notes_text: str = None) -> int:
    """
    根据总时长和页数计算单页字数上限；公式页放宽。
    config.duration: 总授课时长（分钟），可选
    """
    language = config.get("language", "中文")
    is_en = (language == "英文")
    wpm = WORDS_PER_MIN_EN if is_en else WORDS_PER_MIN_ZH
    default = DEFAULT_WORD_LIMIT_EN if is_en else DEFAULT_WORD_LIMIT_ZH

    duration = config.get("duration")  # 分钟，可能为 None / 0 / ""
    try:
        duration = float(duration) if duration else 0
    except (TypeError, ValueError):
        duration = 0

    if duration > 0 and page_count > 0:
        seconds_per_page = duration * 60 / page_count
        limit = int(seconds_per_page / 60 * wpm)
        # 不低于 80 字，不高于 600 字（单页最多 4 分钟口述）
        limit = max(80, min(600, limit))
    else:
        limit = default

    if is_formula_page(notes_text or ""):
        limit = int(limit * FORMULA_RELAX)

    return limit


def get_system_message(config: dict) -> str:
    language = config.get("language", "中文")
    return SYSTEM_MSG_MAP.get(language, SYSTEM_MSG_MAP["中文"])


def build_prompt(config: dict, notes_text: str = None, word_limit: int = None) -> str:
    """
    根据 config 构建完整 prompt

    config 字段：scene / style / language / interactivity / audience / notes / duration
    word_limit: 本页字数上限（由 calc_word_limit 预先算好传入）
    """
    scene = config.get("scene", "不限")
    style = config.get("style", "轻松通俗")
    language = config.get("language", "中文")
    interactivity = config.get("interactivity", "纯讲授")
    audience = config.get("audience", "").strip()
    extra_notes = config.get("notes", "").strip()

    is_english = (language == "英文")

    if word_limit is None:
        word_limit = DEFAULT_WORD_LIMIT_EN if is_english else DEFAULT_WORD_LIMIT_ZH

    if is_english:
        audience_instruction = (
            f"Audience: {audience}. Adjust the depth and tone to suit this audience."
            if audience else ""
        )
        notes_instruction = f"\n\n[ADDITIONAL REQUIREMENTS]\n{extra_notes}" if extra_notes else ""
        prompt = BASE_PROMPT_EN.format(
            word_limit=word_limit,
            scene_instruction=SCENE_MAP_EN.get(scene, SCENE_MAP_EN["不限"]),
            style_instruction=STYLE_MAP_EN.get(style, STYLE_MAP_EN["轻松通俗"]),
            interactivity_instruction=INTERACTIVITY_MAP_EN.get(interactivity, INTERACTIVITY_MAP_EN["纯讲授"]),
            audience_instruction=audience_instruction,
            notes_instruction=notes_instruction,
        )
    else:
        audience_instruction = (
            f"受众：{audience}。请根据该受众背景调整讲稿的专业深度和表达方式。"
            if audience else ""
        )
        notes_instruction = f"\n\n【补充要求】\n{extra_notes}" if extra_notes else ""
        prompt = BASE_PROMPT.format(
            word_limit=word_limit,
            scene_instruction=SCENE_MAP.get(scene, SCENE_MAP["不限"]),
            style_instruction=STYLE_MAP.get(style, STYLE_MAP["轻松通俗"]),
            interactivity_instruction=INTERACTIVITY_MAP.get(interactivity, INTERACTIVITY_MAP["纯讲授"]),
            audience_instruction=audience_instruction,
            language_instruction=LANGUAGE_MAP.get(language, LANGUAGE_MAP["中文"]),
            notes_instruction=notes_instruction,
        )

    # 若有 PPT 备注，追加到 prompt 末尾（英文模板用英文标签）
    if notes_text and notes_text.strip():
        label = "[SLIDE NOTES]" if is_english else "【页面备注】"
        prompt += f"\n\n{label}\n{notes_text.strip()}"

    return prompt
