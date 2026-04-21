import { useEffect, useRef, useState } from 'react';

/* ── Icons (inline SVG, no emoji) ──────────────────────────── */

const IconSparkle = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2l1.8 5.4L19.2 9l-5.4 1.8L12 16.2l-1.8-5.4L4.8 9l5.4-1.8L12 2z" fill="currentColor" />
    <path d="M5 17l.9 2.7L8.6 21l-2.7.9L5 24.6l-.9-2.7L1.4 21l2.7-.9L5 17z" fill="currentColor" opacity="0.5" />
    <path d="M19 3l.6 1.8L21.4 5.4l-1.8.6L19 8l-.6-1.8-1.8-.6 1.8-.6L19 3z" fill="currentColor" opacity="0.5" />
  </svg>
);

const IconClose = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const IconFile = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M14 2v6h6M9 13h6M9 17h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const IconChevron = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconBolt = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H13L14 2z" fill="currentColor" />
  </svg>
);

const IconWarning = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    <path d="M12 9v4M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/* ── Types ─────────────────────────────────────────────────── */

export type Language = 'zh' | 'en';
export type SceneValue = 'education' | 'business' | 'training' | 'speech' | 'custom' | '';

export interface FileInfo {
  name: string;
  size: string;
  pages: number;
  maxPages?: number;
}

export interface SceneConfigValues {
  scene: SceneValue;
  customScene: string;
  audience: string;
  language: Language;
}

export interface SceneConfigModalProps {
  open: boolean;
  file: FileInfo;
  computeUnits?: number;
  availableUnits?: number;
  initialScene?: SceneValue;
  onClose: () => void;
  onSubmit: (values: SceneConfigValues) => void;
  onRecharge?: () => void;
}

const SCENE_OPTIONS: { value: SceneValue; label: string }[] = [
  { value: 'education', label: '课堂教学' },
  { value: 'business', label: '商务演示' },
  { value: 'training', label: '员工培训' },
  { value: 'speech',   label: '演讲报告' },
  { value: 'custom',   label: '自定义' },
];

/* ── Component ─────────────────────────────────────────────── */

export default function SceneConfigModal({
  open,
  file,
  computeUnits = 150,
  availableUnits,
  initialScene,
  onClose,
  onSubmit,
  onRecharge,
}: SceneConfigModalProps) {
  const [scene, setScene]           = useState<SceneValue>(initialScene ?? '');
  const [customScene, setCustomScene] = useState('');
  const [audience, setAudience]     = useState('');
  const [language, setLanguage]     = useState<Language>('zh');
  const customInputRef              = useRef<HTMLInputElement>(null);
  const firstFocusRef               = useRef<HTMLSelectElement>(null);

  const isCustom          = scene === 'custom';
  const isPageOverLimit   = file.maxPages != null && file.pages > file.maxPages;
  const isUnitsInsufficient = availableUnits != null && availableUnits < computeUnits;
  const isSubmitDisabled  = isPageOverLimit || isUnitsInsufficient || !scene || !audience.trim() || (isCustom && !customScene.trim());

  /* Focus trap on open */
  useEffect(() => {
    if (open) {
      setTimeout(() => firstFocusRef.current?.focus(), 50);
    }
  }, [open]);

  /* ESC to close */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  /* Custom input focus on expand */
  useEffect(() => {
    if (isCustom) setTimeout(() => customInputRef.current?.focus(), 310);
  }, [isCustom]);

  const handleSubmit = () => {
    if (isSubmitDisabled) return;
    onSubmit({ scene, customScene, audience, language });
  };

  if (!open) return null;

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10,5,56,0.45)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="relative w-full max-w-[600px] overflow-hidden rounded-xl bg-(--color-surface-container-lowest)"
        style={{ boxShadow: 'var(--shadow-modal)' }}
      >
        {/* ── Header ── */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid rgb(171 167 224 / 20%)' }}
        >
          <div className="flex items-center gap-3 text-(--color-primary)">
            <IconSparkle />
            <h2
              id="modal-title"
              className="text-[18px] font-semibold tracking-tight text-(--color-on-surface)"
            >
              AI解析讲稿
            </h2>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center rounded-lg p-1.5 text-(--color-on-surface-variant) transition-colors cursor-pointer hover:bg-(--color-surface-container-low)"
            aria-label="关闭弹窗"
          >
            <IconClose />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="space-y-5 p-6">

          {/* File info card */}
          <div className="flex items-center gap-4 rounded-lg bg-(--color-surface-container-low) p-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-(--color-surface-container-lowest) text-(--color-primary)"
              style={{ boxShadow: '0 2px 8px rgb(43 41 89 / 6%)' }}
            >
              <IconFile />
            </div>
            <div className="grid min-w-0 flex-1 grid-cols-3 gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-(--color-on-surface-variant) opacity-60">文件名</p>
                <p className="truncate text-sm font-semibold text-(--color-on-surface)">{file.name}</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-(--color-on-surface-variant) opacity-60">文件大小</p>
                <p className="text-sm font-semibold text-(--color-on-surface)">{file.size}</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-(--color-on-surface-variant) opacity-60">页数</p>
                <p
                  className={`text-sm font-semibold ${isPageOverLimit ? 'text-(--color-error)' : 'text-(--color-on-surface)'}`}
                >
                  {file.pages} 页
                </p>
              </div>
            </div>
          </div>

          {/* Page over-limit error */}
          {isPageOverLimit && (
            <div
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-(--color-error)"
              style={{ backgroundColor: '#fff0f2' }}
              role="alert"
              aria-live="assertive"
            >
              <IconWarning />
              <span>文件超过 {file.maxPages} 页限制，请重新选择文件</span>
            </div>
          )}

          {/* 使用场景 */}
          <div className="space-y-2">
            <label htmlFor="scene-select" className="block text-sm font-semibold text-(--color-on-surface)">
              使用场景 <span className="text-(--color-error)" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <select
                id="scene-select"
                ref={firstFocusRef}
                value={scene}
                onChange={(e) => setScene(e.target.value as SceneValue)}
                aria-required="true"
                className="w-full cursor-pointer appearance-none rounded-lg bg-(--color-surface-container-lowest) px-4 pr-10 text-sm text-(--color-on-surface-variant) outline-none transition-all"
                style={{
                  height: '44px',
                  boxShadow: '0 0 0 1px rgb(171 167 224 / 30%)',
                }}
                onFocus={(e) => { e.currentTarget.style.boxShadow = '0 0 0 2px var(--color-primary)'; }}
                onBlur={(e)  => { e.currentTarget.style.boxShadow = '0 0 0 1px rgb(171 167 224 / 30%)'; }}
              >
                <option value="" disabled>请选择使用场景</option>
                {SCENE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-(--color-on-surface-variant)">
                <IconChevron />
              </span>
            </div>

            {/* 自定义场景展开 */}
            <div
              aria-hidden={!isCustom}
              style={{
                display: 'grid',
                gridTemplateRows: isCustom ? '1fr' : '0fr',
                transition: 'grid-template-rows 300ms ease-out',
              }}
            >
              <div style={{ overflow: 'hidden' }}>
                <div className="space-y-2 pt-3">
                  <div className="flex items-center justify-between">
                    <label htmlFor="custom-scene-input" className="block text-sm font-semibold text-(--color-on-surface)">
                      自定义场景描述 <span className="text-(--color-error)" aria-hidden="true">*</span>
                    </label>
                    <span className="text-[11px] font-medium text-(--color-on-surface-variant) opacity-50" aria-live="polite">
                      {customScene.length}/100
                    </span>
                  </div>
                  <input
                    id="custom-scene-input"
                    ref={customInputRef}
                    type="text"
                    maxLength={100}
                    value={customScene}
                    onChange={(e) => setCustomScene(e.target.value)}
                    placeholder="请描述使用场景，如：面向高中生的物理课程"
                    className="w-full rounded-lg bg-(--color-surface-container-lowest) px-4 text-sm text-(--color-on-surface) outline-none transition-all placeholder:text-(--color-on-surface-variant) placeholder:opacity-50"
                    style={{
                      height: '44px',
                      boxShadow: '0 0 0 1px rgb(171 167 224 / 30%)',
                    }}
                    onFocus={(e) => { e.currentTarget.style.boxShadow = '0 0 0 2px var(--color-primary)'; }}
                    onBlur={(e)  => { e.currentTarget.style.boxShadow = '0 0 0 1px rgb(171 167 224 / 30%)'; }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 面向人群 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="audience-input" className="block text-sm font-semibold text-(--color-on-surface)">
                面向人群 <span className="text-(--color-error)" aria-hidden="true">*</span>
              </label>
              <span className="text-[11px] font-medium text-(--color-on-surface-variant) opacity-50" aria-live="polite">
                {audience.length}/50
              </span>
            </div>
            <input
              id="audience-input"
              type="text"
              maxLength={50}
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="如：高中生、企业管理层、技术开发者"
              aria-required="true"
              className="w-full rounded-lg bg-(--color-surface-container-lowest) px-4 text-sm text-(--color-on-surface) outline-none transition-all placeholder:text-(--color-on-surface-variant) placeholder:opacity-50"
              style={{
                height: '44px',
                boxShadow: '0 0 0 1px rgb(171 167 224 / 30%)',
              }}
              onFocus={(e) => { e.currentTarget.style.boxShadow = '0 0 0 2px var(--color-primary)'; }}
              onBlur={(e)  => { e.currentTarget.style.boxShadow = '0 0 0 1px rgb(171 167 224 / 30%)'; }}
            />
          </div>

          {/* 输出语言 */}
          <fieldset>
            <legend className="mb-3 block text-sm font-semibold text-(--color-on-surface)">
              输出语言 <span className="text-(--color-error)" aria-hidden="true">*</span>
            </legend>
            <div className="flex gap-4">
              {(['zh', 'en'] as const).map((lang) => (
                <label key={lang} className="group relative flex-1 cursor-pointer">
                  <input
                    type="radio"
                    name="language"
                    value={lang}
                    checked={language === lang}
                    onChange={() => setLanguage(lang)}
                    className="peer sr-only"
                  />
                  <div
                    className="flex items-center justify-between rounded-lg px-4 py-3 transition-all group-hover:bg-(--color-surface-container-low)"
                    style={{
                      backgroundColor: language === lang ? 'rgb(70 71 211 / 5%)' : 'var(--color-surface-container-lowest)',
                      boxShadow: language === lang
                        ? '0 0 0 2px var(--color-primary)'
                        : '0 0 0 1px rgb(171 167 224 / 30%)',
                    }}
                  >
                    <span className="text-sm font-medium text-(--color-on-surface)">
                      {lang === 'zh' ? '中文' : '英文'}
                    </span>
                    <span
                      className="flex h-4 w-4 items-center justify-center rounded-full transition-all"
                      style={{
                        boxShadow: language === lang
                          ? '0 0 0 1px var(--color-primary)'
                          : '0 0 0 1px var(--color-outline-variant)',
                      }}
                    >
                      <span
                        className="h-2 w-2 rounded-full bg-(--color-primary) transition-transform"
                        style={{ transform: language === lang ? 'scale(1)' : 'scale(0)' }}
                      />
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        {/* ── Footer ── */}
        <div
          className="px-6 py-5 bg-(--color-surface-container-low)"
          style={{ borderTop: '1px solid rgb(171 167 224 / 15%)' }}
        >
          {/* 算力不足提示行 */}
          {isUnitsInsufficient && (
            <div
              className="flex items-center gap-2 rounded-lg px-3 py-2 mb-4 text-sm"
              style={{ backgroundColor: 'rgb(180 19 64 / 6%)' }}
              role="alert"
              aria-live="assertive"
            >
              <span className="text-(--color-error) shrink-0"><IconWarning /></span>
              <span className="font-medium text-(--color-error)">
                算力不足，当前余额：<strong>{availableUnits}</strong>，需要：<strong>{computeUnits}</strong>
              </span>
              {onRecharge && (
                <button
                  onClick={onRecharge}
                  className="ml-auto shrink-0 cursor-pointer text-sm font-semibold underline underline-offset-2 transition-opacity hover:opacity-70"
                  style={{ color: 'var(--color-primary)' }}
                >
                  立即充值
                </button>
              )}
            </div>
          )}

          {/* 操作行 */}
          <div className="flex items-center justify-between">
            {/* 正常算力预估 */}
            {!isUnitsInsufficient ? (
              <div className="flex items-center gap-2">
                <span className="text-(--color-on-surface-variant)"><IconBolt /></span>
                <span className="text-sm font-medium text-(--color-on-surface-variant)">
                  预计消耗：<span className="font-bold text-(--color-on-surface)">{computeUnits}</span> 算力
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-(--color-on-surface-variant)">
                <IconBolt />
                <span className="text-sm text-(--color-on-surface-variant) opacity-60">余额：{availableUnits} 算力</span>
              </div>
            )}

            {/* 按钮组 */}
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="cursor-pointer rounded-lg px-6 py-2.5 text-sm font-semibold text-(--color-on-surface-variant) transition-all hover:bg-white active:scale-95"
                style={{ boxShadow: '0 0 0 1px rgb(171 167 224 / 20%)' }}
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitDisabled}
                className={`rounded-lg px-8 py-2.5 text-sm font-bold transition-all active:scale-95 ${
                  isSubmitDisabled
                    ? 'cursor-not-allowed'
                    : 'cursor-pointer hover:opacity-90'
                }`}
                style={{
                  background: isSubmitDisabled ? 'rgb(171 167 224 / 35%)' : 'var(--color-tertiary)',
                  color: isSubmitDisabled ? 'rgb(89 86 137 / 50%)' : 'var(--color-on-tertiary)',
                  boxShadow: isSubmitDisabled ? 'none' : 'var(--shadow-cta)',
                }}
              >
                开始生成
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
