import { useEffect, useRef, useState, useCallback } from 'react';

/* ── Icons ─────────────────────────────────────────────────── */

const IconClose = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const IconCheck = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconWarning = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    <path d="M12 9v4M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const IconWifi = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M1 6s4.5-4 11-4 11 4 11 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M5 10s2.5-2.5 7-2.5 7 2.5 7 2.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M9 14s1-1 3-1 3 1 3 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <circle cx="12" cy="18" r="1.5" fill="currentColor" />
    <path d="M2 2l20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const IconXCircle = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
    <path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const IconUndo = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3 10h11a6 6 0 016 6v1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3 10l4-4M3 10l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconRedo = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M21 10H10a6 6 0 00-6 6v1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M21 10l-4-4M21 10l-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconClock = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.75" />
    <path d="M12 7v5l3.5 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);


const IconSparkle = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2l1.8 5.4L19.2 9l-5.4 1.8L12 16.2l-1.8-5.4L4.8 9l5.4-1.8L12 2z" fill="currentColor" />
  </svg>
);

const IconStar = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

const IconEdit = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);


/* ── Types ─────────────────────────────────────────────────── */

export type ProgressStatus = 'processing' | 'done' | 'editing' | 'disconnected' | 'failed' | 'timeout';

export interface SlideScript {
  page: number;
  content: string;
  failed?: boolean;
}

export interface ProgressModalProps {
  open: boolean;
  status: ProgressStatus;
  totalPages: number;
  currentPage: number;
  elapsedSeconds?: number;
  consumedUnits?: number;
  failedPages?: number;
  scripts: SlideScript[];
  onClose?: () => void;
  onRetry?: () => void;
  /** 跳转个人中心-草稿 */
  onGoToProfile?: () => void;
  /** 编辑确认后回调，返回用户编辑好的讲稿 */
  onConfirm?: (scripts: SlideScript[]) => void;
  /** 评分反馈提交 */
  onFeedback?: (rating: number, feedback?: string) => void;
}

/* ── 示例数据 ───────────────────────────────────────────────── */

export const DEMO_SCRIPTS: SlideScript[] = [
  { page: 1, content: '大家好，今天我们来学习牛顿第一定律，也就是惯性定律。在探讨运动规律之前，我们先来思考一个生活中的问题……' },
  { page: 2, content: '让我们通过一个经典实验来理解惯性的概念。当一辆行驶中的汽车突然刹车，车上的乘客会向前倾，这正是惯性在起作用……' },
  { page: 3, content: '牛顿第二定律告诉我们，力等于质量乘以加速度（F = ma）。这个公式是整个经典力学的核心……' },
  { page: 4, content: '', failed: true },
  { page: 5, content: '作用力与反作用力总是大小相等、方向相反，并且作用在两个不同的物体上……' },
  { page: 6, content: '摩擦力是阻碍物体相对滑动的力，分为静摩擦力和动摩擦力两种……' },
  { page: 7, content: '接下来我们讨论摩擦力在日常生活中的应用，例如汽车轮胎的花纹设计……' },
];

/* ── 工具函数 ───────────────────────────────────────────────── */

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m} 分 ${s} 秒` : `${s} 秒`;
}

function estimateRemaining(current: number, total: number, elapsed: number) {
  if (current === 0) return '计算中…';
  const remaining = Math.round((elapsed / current) * (total - current));
  return `约 ${formatTime(remaining)}`;
}

/* ── 编辑区单条讲稿 ─────────────────────────────────────────── */
interface EditableSlideProps {
  slide: SlideScript;
  onChange: (page: number, content: string) => void;
}

function EditableSlide({ slide, onChange }: EditableSlideProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  /* 初始化 contenteditable 内容 */
  useEffect(() => {
    if (!editorRef.current) return;
    editorRef.current.innerText = slide.content;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInput = useCallback(() => {
    if (!editorRef.current) return;
    onChange(slide.page, editorRef.current.innerText);
  }, [slide.page, onChange]);

  if (slide.failed) {
    return (
      <div className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm border-l-2"
        style={{ backgroundColor: '#fefce8', borderLeftColor: '#f59e0b', color: '#78350f' }}>
        <IconWarning /><span>该页解析失败，算力已退还</span>
      </div>
    );
  }

  return (
    <div
      ref={editorRef}
      contentEditable
      suppressContentEditableWarning
      onInput={handleInput}
      className="min-h-[44px] w-full rounded-lg px-3 py-2.5 text-sm leading-relaxed outline-none transition-colors"
      style={{
        color: 'var(--color-on-surface-variant)',
        boxShadow: '0 0 0 1px var(--color-outline-variant)',
        caretColor: 'var(--color-primary)',
      }}
      onFocus={(e) => { e.currentTarget.style.boxShadow = '0 0 0 2px var(--color-primary)'; }}
      onBlur={(e)  => { e.currentTarget.style.boxShadow = '0 0 0 1px var(--color-outline-variant)'; }}
      aria-label={`第 ${slide.page} 页讲稿内容`}
      aria-multiline="true"
    />
  );
}

/* ── 主组件 ─────────────────────────────────────────────────── */

export default function ProgressModal({
  open,
  status,
  totalPages,
  currentPage,
  elapsedSeconds = 0,
  consumedUnits,
  failedPages = 0,
  scripts,
  onClose,
  onRetry,
  onGoToProfile,
  onConfirm,
  onFeedback,
}: ProgressModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [typedMap, setTypedMap] = useState<Record<number, string>>({});

  /* editing 状态的本地讲稿副本 */
  const [editedScripts, setEditedScripts] = useState<SlideScript[]>([]);

  const percent = totalPages > 0 ? Math.round((currentPage / totalPages) * 100) : 0;
  /* done 状态也直接进入可编辑模式，editing 保留用于外部显式传入 */
  const isEditing = status === 'editing' || status === 'done';

  /* 进入 done / editing 时初始化副本 */
  useEffect(() => {
    if (status === 'editing' || status === 'done') setEditedScripts(scripts.map((s) => ({ ...s })));
  }, [status, scripts]);

  /* 打字机：processing 最后一页 */
  useEffect(() => {
    if (status !== 'processing') return;
    const last = scripts[scripts.length - 1];
    if (!last || last.failed) return;
    const full = last.content;
    if ((typedMap[last.page] ?? '').length >= full.length) return;
    let i = typedMap[last.page]?.length ?? 0;
    const speed = full.length > 200 ? 20 : full.length > 100 ? 25 : 30;
    const timer = setInterval(() => {
      i++;
      setTypedMap((p) => ({ ...p, [last.page]: full.slice(0, i) }));
      if (i >= full.length) clearInterval(timer);
    }, speed);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scripts.length, status]);

  /* done/disconnected/failed 时填满打字图 */
  useEffect(() => {
    if (['done', 'disconnected', 'failed', 'editing'].includes(status)) {
      setTypedMap((p) => {
        const n = { ...p };
        scripts.forEach((s) => { if (s.content) n[s.page] = s.content; });
        return n;
      });
    }
  }, [status, scripts]);

  /* 自动滚动 */
  useEffect(() => {
    if (status === 'processing' && scrollRef.current)
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [typedMap, status]);

  /* ESC 关闭（仅限可关闭状态） */
  useEffect(() => {
    const closeable = !['processing', 'done', 'editing'].includes(status);
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open && closeable) onClose?.();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, status, onClose]);

  /* editing 确认 */
  const handleConfirm = () => onConfirm?.(editedScripts);

  /* 编辑回调 */
  const handleEditContent = useCallback((page: number, content: string) => {
    setEditedScripts((p) => p.map((s) => s.page === page ? { ...s, content } : s));
  }, []);

  if (!open) return null;

  /* ── 状态头部配置 ── */
  const headerConfig = {
    processing:  { icon: <IconSparkle />, iconColor: 'var(--color-primary)',  text: '正在生成讲稿…' },
    done:        { icon: <IconCheck />,   iconColor: 'var(--color-tertiary)', text: '解析完成' },
    editing:     { icon: <IconEdit />,    iconColor: 'var(--color-primary)',  text: '编辑讲稿' },
    disconnected:{ icon: <IconWifi />,    iconColor: '#d97706',               text: '网络连接中断' },
    failed:      { icon: <IconXCircle />, iconColor: 'var(--color-error)',    text: '解析失败' },
    timeout:     { icon: <IconClock />,   iconColor: '#d97706',               text: '解析超时' },
  }[status];

  const progressColor = {
    processing:  'var(--color-primary)',
    done:        'var(--color-tertiary)',
    editing:     'var(--color-tertiary)',
    disconnected:'#f59e0b',
    failed:      'var(--color-error)',
    timeout:     '#f59e0b',
  }[status];

  const displayScripts = isEditing ? editedScripts : scripts;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="progress-title"
        className="relative flex w-full max-w-[700px] flex-col overflow-hidden rounded-xl bg-(--color-surface-container-lowest)"
        style={{ height: isEditing ? '560px' : '500px', border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-modal)', transition: 'height 300ms ease' }}
      >

        {/* ── 进度信息区 ── */}
        <div className="shrink-0 px-6 pt-4 pb-3"
          style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>

          {/* 标题行 */}
          <div className={`flex items-center justify-between ${isEditing ? 'mb-0' : 'mb-3'}`}>
            <div className="flex items-center gap-2.5" style={{ color: headerConfig.iconColor }}>
              {headerConfig.icon}
              <h2 id="progress-title" className="text-[18px] font-semibold text-(--color-on-surface) tracking-tight">
                {headerConfig.text}
              </h2>
              {/* done/editing 状态：撤销重做按钮 */}
              {isEditing && (
                <div className="ml-3 flex items-center gap-2">
                  <button
                    onMouseDown={(e) => { e.preventDefault(); document.execCommand('undo'); }}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-all hover:opacity-80 active:scale-95"
                    style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}
                    title="撤销 (Ctrl+Z)" aria-label="撤销"
                  ><IconUndo /></button>
                  <button
                    onMouseDown={(e) => { e.preventDefault(); document.execCommand('redo'); }}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-all hover:opacity-80 active:scale-95"
                    style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}
                    title="重做 (Ctrl+Y)" aria-label="重做"
                  ><IconRedo /></button>
                </div>
              )}
            </div>
            {/* 右上角关闭按钮（done/editing 状态显示） */}
            {isEditing && (
              <button
                onClick={onClose}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-all hover:opacity-70"
                style={{ color: 'var(--color-on-surface-variant)' }}
                aria-label="关闭"
              >
                <IconClose />
              </button>
            )}
          </div>

          {/* 进度条（解析完成后隐藏） */}
          {status !== 'done' && status !== 'editing' && (
            <div className="mb-3 h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--color-surface-container-high)' }}
              role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full transition-all duration-300 ease-out"
                style={{
                  width: `${percent}%`,
                  backgroundColor: progressColor,
                }} />
            </div>
          )}

          {/* 进度详情 */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-(--color-on-surface-variant)">
            {status === 'processing' && (
              <>
                <span>第 <span className="font-semibold text-(--color-on-surface)">{currentPage}</span> / {totalPages} 页</span>
                <span className="opacity-30">|</span>
                <span>预计剩余：{estimateRemaining(currentPage, totalPages, elapsedSeconds)}</span>
              </>
            )}
            {status === 'disconnected' && (
              <span style={{ color: '#d97706' }}>
                后台继续解析，完成后自动保存至
                <button onClick={onGoToProfile} className="cursor-pointer font-semibold underline underline-offset-2 transition-opacity hover:opacity-70 ml-0.5">个人中心-草稿</button>
              </span>
            )}
            {status === 'failed'       && <span className="text-(--color-error)">所有页面解析失败，请稍后重试</span>}
            {status === 'timeout'      && <span style={{ color: '#d97706' }}>当前请求解析的用户过多，任务已进入后台继续解析</span>}
          </div>
          {status === 'failed' && (
            <p className="mt-1.5 text-sm text-(--color-on-surface-variant) opacity-70">
              已消耗算力：0（失败页不计费）
            </p>
          )}
          {status === 'timeout' && (
            <p className="mt-1.5 text-xs text-(--color-on-surface-variant) opacity-60">
              完成后自动保存至
              <button onClick={onGoToProfile} className="cursor-pointer font-semibold underline underline-offset-2 transition-opacity hover:opacity-70 mx-0.5" style={{ opacity: 1, color: 'var(--color-on-surface-variant)' }}>个人中心-草稿</button>
              ，请稍后前往查看
            </p>
          )}

          {/* 解析中提示横幅 */}
          {status === 'processing' && (
            <div
              className="mt-3 flex items-start gap-2.5 rounded-lg px-3.5 py-2.5"
              style={{
                backgroundColor: 'var(--color-surface-container-low)',
                border: '1px solid var(--color-outline-variant)',
              }}
            >
              <svg className="mt-px shrink-0" width="14" height="14" viewBox="0 0 24 24" fill="none"
                aria-hidden="true" style={{ color: 'var(--color-primary)' }}>
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
                <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <div className="space-y-0.5">
                <p className="text-xs leading-relaxed" style={{ color: 'var(--color-on-surface-variant)' }}>
                  如您退出当前页面，可前往
                  <button
                    onClick={onGoToProfile}
                    className="cursor-pointer font-semibold underline underline-offset-2 transition-opacity hover:opacity-70"
                    style={{ color: 'var(--color-primary)' }}
                  >个人中心 - 草稿</button>
                  查看解析结果。
                </p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.7 }}>
                  任务一经提交不可自主取消。
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── 讲稿区 ── */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4"
          style={{ backgroundColor: 'var(--color-surface-container-low)' }}>
          {status === 'failed' ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-(--color-on-surface-variant) opacity-50">
              <IconXCircle /><p className="text-sm">暂无可用讲稿</p>
            </div>
          ) : status === 'timeout' ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-(--color-on-surface-variant)">
              <div className="opacity-30"><IconClock /></div>
              <div className="text-center px-8">
                <p className="text-sm font-semibold opacity-60">任务已在后台继续解析</p>
                <p className="mt-2 text-xs leading-relaxed opacity-40">
                  当前请求解析的用户过多，可能导致解析时长过长。任务已进入后台继续解析，完成后自动保存至
                  <button onClick={onGoToProfile} className="cursor-pointer font-semibold underline underline-offset-2 transition-opacity hover:opacity-70 mx-0.5" style={{ opacity: 0.8 }}>个人中心-草稿</button>。
                </p>
              </div>
            </div>
          ) : displayScripts.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-(--color-on-surface-variant) opacity-40">
              生成中，请稍候…
            </div>
          ) : (
            <div className="space-y-4">
              {displayScripts.map((slide, idx) => {
                const isCurrentPage = status === 'processing' && idx === scripts.length - 1 && !slide.failed;
                const displayText   = typedMap[slide.page] ?? slide.content ?? '';
                const showCursor    = isCurrentPage && displayText.length < slide.content.length;

                return (
                  <div key={slide.page}>
                    <p className="mb-1.5 text-[15px] font-semibold text-(--color-on-surface)">
                      【第 {slide.page} 页】
                    </p>

                    {isEditing ? (
                      /* 编辑模式：contenteditable */
                      <div data-editor-page={slide.page}>
                        <EditableSlide
                          slide={slide}
                          onChange={handleEditContent}
                        />
                      </div>
                    ) : (
                      /* 只读模式 */
                      slide.failed ? (
                        <div className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm"
                          style={{ backgroundColor: 'rgb(245 158 11 / 8%)', color: '#92400e' }}>
                          <IconWarning /><span>该页解析失败，算力已退还</span>
                        </div>
                      ) : (
                        <div className="rounded-md px-3 py-2.5 transition-colors"
                          style={isCurrentPage ? {
                            backgroundColor: 'var(--color-surface-container-low)',
                            outline: '1px solid var(--color-outline-variant)',
                          } : {}}>
                          <p className="text-sm leading-relaxed text-(--color-on-surface-variant)">
                            {displayText}
                            {showCursor && (
                              <span className="ml-px inline-block w-0.5 align-text-bottom"
                                style={{ height: '1em', backgroundColor: 'var(--color-primary)', animation: 'blink-cursor 0.8s step-end infinite' }}
                                aria-hidden="true" />
                            )}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                );
              })}

              {status === 'done' && (
                <p className="pt-2 text-center text-sm text-(--color-on-surface-variant) opacity-50">
                  解析完成，请确认讲稿内容后填充
                </p>
              )}
            </div>
          )}
        </div>

        {/* ── 底部操作区 ── */}
        {(status === 'done' || isEditing || status === 'disconnected' || status === 'failed' || status === 'timeout') && (
          <div className="shrink-0 flex items-center justify-between gap-3 px-6 py-4"
            style={{ borderTop: '1px solid var(--color-outline-variant)' }}>

            {/* 左侧：评分 → 反馈（done 状态）/ 提示文字（其他状态） */}
            <div className="flex min-w-0 flex-1 items-center gap-2">
              {status === 'done' && (
                ratingSubmitted ? (
                  <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.6 }}>
                    {rating <= 3 ? '感谢反馈，我们会持续改进' : '感谢评分'}
                  </span>
                ) : rating >= 1 && rating <= 3 ? (
                  /* 低分（1-3星）：展示反馈输入框 */
                  <div className="relative min-w-0 flex-1">
                    <input
                      type="text"
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="请告诉我们哪里需要改进…"
                      className="w-full rounded-lg py-2 pl-3 pr-24 text-xs outline-none transition-all"
                      style={{
                        backgroundColor: 'var(--color-surface-container-lowest)',
                        border: feedbackText.length > 50 ? '1px solid var(--color-error)' : '1px solid var(--color-outline-variant)',
                        color: 'var(--color-on-surface)',
                      }}
                    />
                    {feedbackText.length > 50 && (
                      <span className="pointer-events-none absolute left-3 -bottom-4 text-[10px] tabular-nums" style={{ color: 'var(--color-error)' }}>
                        已超出 {feedbackText.length - 50} 字
                      </span>
                    )}
                    <button
                      onClick={() => {
                        setRatingSubmitted(true);
                        onFeedback?.(rating, feedbackText);
                      }}
                      disabled={feedbackText.length > 50}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 shrink-0 rounded-md px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
                      style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)' }}
                    >
                      提交反馈
                    </button>
                  </div>
                ) : (
                  /* 未评分：显示五星评分 */
                  <>
                    <span className="shrink-0 text-xs" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.6 }}>为本次解析评分</span>
                    <div className="flex items-center gap-0.5">
                      {[1,2,3,4,5].map((star) => (
                        <button
                          key={star}
                          onClick={() => {
                            setRating(star);
                            if (star > 3) {
                              setRatingSubmitted(true);
                              onFeedback?.(star);
                            }
                          }}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                          aria-label={`${star} 星`}
                          style={{ color: star <= (hoverRating || rating) ? '#f59e0b' : 'var(--color-outline-variant)' }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill={star <= (hoverRating || rating) ? 'currentColor' : 'none'} aria-hidden="true">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                          </svg>
                        </button>
                      ))}
                    </div>
                  </>
                )
              )}
              {status === 'editing' && (
                <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.6 }}>点击文本直接编辑</span>
              )}
              {status === 'disconnected' && (
                <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.6 }}>
                  后台继续解析，完成后自动保存至
                  <button onClick={onGoToProfile} className="cursor-pointer font-semibold underline underline-offset-2 transition-opacity hover:opacity-70 ml-0.5">个人中心-草稿</button>
                </span>
              )}
              {status === 'failed' && (
                <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.6 }}>失败页不计费</span>
              )}
            </div>

            {/* 右侧按钮 */}
            <div className="flex items-center gap-3">
              {/* done / editing：确认讲稿 */}
              {isEditing && (
                <button onClick={handleConfirm}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-bold text-(--color-on-tertiary) transition-all hover:opacity-90 active:scale-95"
                  style={{ backgroundColor: 'var(--color-tertiary)' }}>
                  确认讲稿
                </button>
              )}
              {status === 'disconnected' && (
                <button onClick={onClose}
                  className="cursor-pointer rounded-lg px-8 py-2.5 text-sm font-semibold text-(--color-on-surface-variant) transition-all hover:bg-(--color-surface-container) active:scale-95"
                  style={{ boxShadow: '0 0 0 1px rgb(171 167 224 / 20%)' }}>
                  关闭
                </button>
              )}
              {status === 'failed' && (
                <>
                  <button onClick={onClose}
                    className="cursor-pointer rounded-lg px-8 py-2.5 text-sm font-semibold text-(--color-on-surface-variant) transition-all hover:bg-(--color-surface-container) active:scale-95"
                    style={{ border: '1px solid var(--color-outline-variant)' }}>
                    关闭
                  </button>
                  {onRetry && (
                    <button onClick={onRetry}
                      className="cursor-pointer rounded-lg px-6 py-2.5 text-sm font-bold text-(--color-on-tertiary) transition-all hover:opacity-90 active:scale-95"
                      style={{ backgroundColor: 'var(--color-tertiary)' }}>
                      重新上传
                    </button>
                  )}
                </>
              )}
              {status === 'timeout' && (
                <>
                  <button onClick={onClose}
                    className="cursor-pointer rounded-lg px-5 py-2.5 text-sm font-semibold text-(--color-on-surface-variant) transition-all hover:bg-(--color-surface-container) active:scale-95"
                    style={{ border: '1px solid var(--color-outline-variant)' }}>
                    关闭
                  </button>
                  <button
                    onClick={() => { onClose?.(); onGoToProfile?.(); }}
                    className="cursor-pointer rounded-lg px-6 py-2.5 text-sm font-bold text-(--color-on-tertiary) transition-all hover:opacity-90 active:scale-95"
                    style={{ backgroundColor: 'var(--color-tertiary)' }}>
                    前往个人中心
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes blink-cursor { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes pulse-bar    { 0%,100%{opacity:1} 50%{opacity:.75} }
        [contenteditable]:empty:before {
          content: attr(placeholder);
          color: var(--color-on-surface-variant);
          opacity: .4;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
