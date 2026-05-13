import { useCallback, useEffect, useRef, useState } from 'react';
import { uploadFile } from '@/api/files';
import { createAnalysisTask, getHistoryTasks } from '@/api/analysis';
import { useAnalysisStore } from '@/stores/analysisStore';
import type { HistoryTask } from '@/api/types';

/* ── Icons ──────────────────────────────────────────────────── */

const IconClose = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const IconUpload = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconFile = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M14 2v6h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const IconReplace = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const IconSparkle = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2l1.8 5.4L19.2 9l-5.4 1.8L12 16.2l-1.8-5.4L4.8 9l5.4-1.8L12 2z" fill="currentColor" />
    <path d="M19 3l.6 1.8L21.4 5.4l-1.8.6L19 8l-.6-1.8-1.8-.6 1.8-.6L19 3z" fill="currentColor" opacity="0.5" />
  </svg>
);

const IconImport = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 3v12M8 11l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 17v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const IconBolt = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H13L14 2z" fill="currentColor" />
  </svg>
);

const IconWarningSmall = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    <path d="M12 9v4M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const IconWarningLarge = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M12 9v4M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const IconCheck = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ── Types ──────────────────────────────────────────────────── */

export type UploadStep = 'select' | 'uploading' | 'overlimit' | 'success';
export type UploadAction = 'analyze' | 'import';

export interface OverLimitInfo {
  reason: 'pages' | 'size';
  currentPages?: number;
  maxPages?: number;
  currentSize?: string;   // 如 "312.4 MB"
  maxSize?: string;       // 如 "300 MB"
}

export interface ScriptConfig {
  scene: string;         // 讲稿场景
  audience: string;      // 面向人群（自由文本）
  style: string;         // 讲稿风格
  language: string;      // 讲稿语言
  duration: string;      // 总演示时长（分钟，可选）
  interactivity: string; // 互动性
  notes: string;         // 补充说明（可选）
}

const DEFAULT_CONFIG: ScriptConfig = {
  scene: '不限',
  audience: '',
  style: '轻松通俗',
  language: '中文',
  duration: '',
  interactivity: '纯讲授',
  notes: '',
};

export interface UploadResult {
  name: string;
  size: string;
  action: UploadAction;
  scriptConfig?: ScriptConfig;
}

interface UploadModalProps {
  open: boolean;
  /** demo 用：直接定位到某个步骤 */
  initialStep?: UploadStep;
  /** 模拟上传耗时（ms），默认 3000 */
  uploadDuration?: number;
  /** 可用算力；传入时启用不足校验 */
  availableUnits?: number;
  /** PPT 页数，用于动态计算算力：pageCount × 5 */
  pageCount?: number;
  /** demo 用：超页限制信息 */
  overLimitInfo?: OverLimitInfo;
  onClose: () => void;
  onSuccess: (result: UploadResult) => void;
  onRecharge?: () => void;
  /** 点击历史条目「选用」 */
  onSelectHistory?: (task: HistoryTask) => void;
  /** 点击「查看全部历史」 */
  onViewAllHistory?: () => void;
}

/* ── 常量 ───────────────────────────────────────────────────── */

const ACCEPTED_TYPES = [
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const ACCEPTED_EXTS = ['.ppt', '.pptx', '.pdf', '.doc', '.docx'];
const MAX_FILE_SIZE = 300 * 1024 * 1024; // 300 MB

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** 返回错误文案，null 表示合法 */
function validateFile(file: File): string | null {
  const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  if (!ACCEPTED_EXTS.includes(ext) && !ACCEPTED_TYPES.includes(file.type))
    return '仅支持 PPT、PPTX、PDF、DOC、DOCX 格式';
  if (file.size > MAX_FILE_SIZE)
    return '文件大小不能超过 300 MB';
  return null;
}

const DEMO_FILE = { name: '课程讲义.pptx', size: 2411724 } as File;

/* ── 主组件 ─────────────────────────────────────────────────── */

export default function UploadModal({
  open,
  initialStep = 'select',
  uploadDuration = 3000,
  availableUnits,
  pageCount: pageCountProp,
  overLimitInfo,
  onClose,
  onSuccess,
  onRecharge,
  onSelectHistory,
  onViewAllHistory,
}: UploadModalProps) {
  // 优先使用 store 中上传后得到的真实页数，fallback 到 prop
  const storePageCount = useAnalysisStore((s) => s.pageCount);
  const pageCount = storePageCount ?? pageCountProp;
  const analysisCost = pageCount != null ? pageCount * 5 : 100;
  const isInsufficient = availableUnits != null && availableUnits < analysisCost;

  const initFile   = initialStep !== 'select' ? DEMO_FILE : null;
  const initProg   = initialStep === 'uploading' ? 45 : initialStep !== 'select' ? 100 : 0;
  const initAction: UploadAction = 'import';

  const [step, setStep]         = useState<UploadStep>(initialStep);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile]         = useState<File | null>(initFile);
  const [progress, setProgress] = useState(initProg);
  const [error, setError]       = useState<string | null>(null);
  const [action, setAction]     = useState<UploadAction>(initAction);
  const [config, setConfig]     = useState<ScriptConfig>(DEFAULT_CONFIG);
  const [historyTasks, setHistoryTasks] = useState<HistoryTask[]>([]);
  const inputRef                = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      getHistoryTasks().then(setHistoryTasks).catch(() => {});
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      setStep(initialStep);
      setFile(initialStep !== 'select' ? DEMO_FILE : null);
      setProgress(initialStep === 'uploading' ? 45 : initialStep !== 'select' ? 100 : 0);
      setError(null);
      setDragOver(false);
      setAction('import');
    }
  }, [open, initialStep]); // eslint-disable-line react-hooks/exhaustive-deps

  const startUpload = useCallback(async (f: File) => {
    const fileError = validateFile(f);
    if (fileError) { setError(fileError); return; }
    setFile(f);
    setError(null);
    setStep('uploading');
    setProgress(0);

    try {
      const result = await uploadFile(f, (p) => setProgress(p));

      // 存入 store
      useAnalysisStore.getState().setFileInfo(result.fileId, result.fileName, result.pageCount);

      // overLimitInfo 传入时模拟超页（实际应由服务端返回）
      if (overLimitInfo) {
        setStep('overlimit');
      } else {
        setAction('import');
        setStep('success');
      }
    } catch (err) {
      setError('上传失败，请重试');
      setStep('select');
    }
  }, [overLimitInfo]);

  const onDragOver  = (e: React.DragEvent) => { e.preventDefault(); setDragOver(true); };
  const onDragLeave = () => setDragOver(false);
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) startUpload(f);
  };
  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) startUpload(f);
    e.target.value = '';
  };

  const durationOverLimit = action === 'analyze' && config.duration !== '' && Number(config.duration) > 50;

  const handleConfirm = async () => {
    if (!file) return;

    const store = useAnalysisStore.getState();
    const fileId = store.fileId;
    if (!fileId) {
      setError('文件信息丢失，请重新上传');
      return;
    }

    try {
      store.setPhase('creating');
      const { taskId } = await createAnalysisTask({
        fileId,
        action,
        config: action === 'analyze' ? config : undefined,
      });
      store.setTaskId(taskId);

      onSuccess({
        name: file.name,
        size: formatBytes(file.size),
        action,
        scriptConfig: action === 'analyze' ? config : undefined,
      });
    } catch (err) {
      setError('创建任务失败，请重试');
      store.setPhase('failed');
    }
  };

  const resetToSelect = () => {
    setStep('select');
    setFile(null);
    setProgress(0);
    setError(null);
  };

  if (!open) return null;

  const TITLE: Record<UploadStep, string> = {
    select: '上传文件',
    uploading: '上传文件',
    overlimit: '上传文件',
    success: '上传成功',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={(e) => { if (e.target === e.currentTarget && step !== 'uploading') onClose(); }}
    >
      <div
        className="relative flex max-h-[92vh] w-[540px] max-w-[calc(100vw-32px)] flex-col rounded-xl overflow-hidden"
        style={{
          backgroundColor: 'var(--color-surface-container-lowest)',
          border: '1px solid var(--color-outline-variant)',
          boxShadow: 'var(--shadow-modal)',
        }}
      >
        {/* 标题栏 */}
        <div
          className="flex items-center justify-between px-6 pt-5 pb-4"
          style={{ borderBottom: '1px solid var(--color-outline-variant)' }}
        >
          <h2 className="text-base font-bold" style={{ color: 'var(--color-on-surface)' }}>
            {TITLE[step]}
          </h2>
          {step !== 'uploading' && (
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

        {/* 内容区（可滚动） */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'select' && (
            <>
              <SelectArea
                dragOver={dragOver}
                error={error}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onClick={() => inputRef.current?.click()}
              />
              {historyTasks.length > 0 && (
                <RecentHistory
                  tasks={historyTasks.slice(0, 3)}
                  hasMore={historyTasks.length > 3}
                  onSelect={onSelectHistory}
                  onViewAll={onViewAllHistory}
                />
              )}
            </>
          )}
          {step === 'uploading' && file && (
            <UploadingArea file={file} progress={progress} />
          )}
          {step === 'overlimit' && file && (
            <OverlimitArea
              file={file}
              info={overLimitInfo ?? { currentPages: 52, maxPages: 50 }}
              onDirectSelect={() => inputRef.current?.click()}
            />
          )}
          {step === 'success' && file && (
            <SuccessArea
              file={file}
              action={action}
              availableUnits={availableUnits}
              pageCount={pageCount}
              analysisCost={analysisCost}
              isInsufficient={isInsufficient}
              config={config}
              onActionChange={setAction}
              onConfigChange={setConfig}
              onReselect={resetToSelect}
              onRecharge={onRecharge}
            />
          )}
        </div>

        {/* 底部按钮 —— 仅 success 步骤显示 */}
        {step === 'success' && (
          <div
            className="flex items-center justify-between px-6 pb-5 pt-4"
            style={{ borderTop: '1px solid var(--color-outline-variant)' }}
          >
            {/* 左侧算力提示 */}
            <div className="flex h-10 items-center gap-1.5">
              {action === 'analyze' ? (
                isInsufficient ? (
                  <span className="flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--color-error)' }}>
                    <IconWarningSmall /> 算力不足，无法解析
                  </span>
                ) : (
                  <span
                    className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                    style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}
                  >
                    <span style={{ color: 'var(--color-primary)' }}><IconBolt /></span>
                    消耗 {analysisCost} 算力
                  </span>
                )
              ) : (
                <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.55 }}>
                  不消耗算力
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="flex h-10 cursor-pointer items-center rounded-lg px-5 text-sm font-medium transition-all"
                style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}
              >
                取消
              </button>
              <button
                onClick={handleConfirm}
                disabled={(action === 'analyze' && isInsufficient) || durationOverLimit}
                className="flex h-10 cursor-pointer items-center rounded-lg px-6 text-sm font-medium transition-all hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                style={{
                  backgroundColor: action === 'analyze' ? 'var(--color-primary)' : 'var(--color-tertiary)',
                  color: action === 'analyze' ? 'var(--color-on-primary)' : 'var(--color-on-tertiary)',
                }}
              >
                {action === 'analyze' ? '开始解析' : '直接导入'}
              </button>
            </div>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_EXTS.join(',')}
          className="hidden"
          onChange={onInputChange}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

/* ── 选择文件 ───────────────────────────────────────────────── */

interface SelectAreaProps {
  dragOver: boolean;
  error: string | null;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onClick: () => void;
}

function SelectArea({ dragOver, error, onDragOver, onDragLeave, onDrop, onClick }: SelectAreaProps) {
  return (
    <div className="flex flex-col gap-4">
      <div
        role="button"
        tabIndex={0}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={onClick}
        onKeyDown={(e) => e.key === 'Enter' && onClick()}
        className="flex cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed px-6 py-10 transition-all"
        style={{
          borderColor: dragOver ? 'var(--color-primary)' : 'var(--color-outline-variant)',
          backgroundColor: dragOver ? 'var(--color-surface-container)' : 'var(--color-surface-container-low)',
          outline: 'none',
        }}
      >
        <div
          className="flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-200"
          style={{
            backgroundColor: dragOver ? 'var(--color-primary)' : 'var(--color-surface-container-high)',
            color: dragOver ? 'var(--color-on-primary)' : 'var(--color-primary)',
          }}
        >
          <IconUpload />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
            拖拽文件到此处，或{' '}
            <span style={{ color: 'var(--color-primary)' }}>点击选择文件</span>
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
            支持 PPT、PPTX、PDF、DOC、DOCX，最大 300 MB
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.65 }}>
            文件每页将作为一个片段，单个视频最多可创建 80 个片段
          </p>
        </div>
      </div>

      {error && (
        <div
          className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm"
          style={{ backgroundColor: 'var(--color-error-container)', color: 'var(--color-on-error)' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
            <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {ACCEPTED_EXTS.map((ext) => (
          <span
            key={ext}
            className="rounded-md px-2.5 py-1 text-xs font-medium"
            style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}
          >
            {ext}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── 上传中 ─────────────────────────────────────────────────── */

function UploadingArea({ file, progress }: { file: File; progress: number }) {
  return (
    <div className="flex flex-col gap-5">
      <div
        className="flex items-center gap-3 rounded-xl p-4"
        style={{ backgroundColor: 'var(--color-surface-container-low)' }}
      >
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: 'var(--color-surface-container-high)', color: 'var(--color-primary)' }}
        >
          <IconFile />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
            {file.name}
          </p>
          <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
            {formatBytes(file.size)}
          </p>
        </div>
        <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--color-primary)' }}>
          {progress}%
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <div
          className="h-2 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: 'var(--color-surface-container-high)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-primary-container) 100%)',
            }}
          />
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
            {progress < 100 ? '正在上传，请勿关闭窗口…' : '处理中…'}
          </p>
          <p className="text-xs font-medium tabular-nums" style={{ color: 'var(--color-on-surface-variant)' }}>
            {progress < 100
              ? `${Math.round(file.size * progress / 100 / 1024)} KB / ${Math.round(file.size / 1024)} KB`
              : '完成'}
          </p>
        </div>
      </div>

      <div
        className="flex items-center gap-2 rounded-lg px-4 py-3 text-sm"
        style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}
      >
        <LoadingDots />
        <span>
          {progress < 40 ? '正在传输文件…' : progress < 80 ? '文件传输中，即将完成…' : '上传完成，正在处理…'}
        </span>
      </div>
    </div>
  );
}

/* ── 超页限制 ───────────────────────────────────────────────── */

interface OverlimitAreaProps {
  file: File;
  info: OverLimitInfo;
  onDirectSelect: () => void;
}

function OverlimitArea({ file, info, onDirectSelect }: OverlimitAreaProps) {
  const onReselect = onDirectSelect;
  return (
    <div className="flex flex-col gap-4">
      {/* 文件行 */}
      <div
        className="flex items-center gap-3 rounded-xl px-4 py-3"
        style={{
          backgroundColor: 'var(--color-surface-container-low)',
          border: '1px solid var(--color-surface-container-high)',
        }}
      >
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: 'var(--color-surface-container-high)', color: 'var(--color-on-surface-variant)' }}
        >
          <IconFile />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
            {file.name}
          </p>
          <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
            {formatBytes(file.size)}
          </p>
        </div>
        <button
          onClick={onReselect}
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-all hover:opacity-70"
          style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}
          aria-label="重新选择"
          title="重新选择文件"
        >
          <IconReplace />
        </button>
      </div>

      {/* 错误主体 */}
      <div
        className="flex flex-col items-center gap-3 rounded-xl px-6 py-7 text-center"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--color-error) 6%, var(--color-surface-container-lowest))',
          border: '1.5px solid color-mix(in srgb, var(--color-error) 20%, transparent)',
        }}
      >
        <div style={{ color: 'var(--color-error)' }}>
          <IconWarningLarge />
        </div>
        <div>
          <p className="text-sm font-bold" style={{ color: 'var(--color-on-surface)' }}>
            {info.reason === 'size' ? '文件大小超出限制' : '文件页数超出限制'}
          </p>
          <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--color-on-surface-variant)' }}>
            {info.reason === 'size' ? (
              <>
                当前文件大小 <strong style={{ color: 'var(--color-on-surface)' }}>{info.currentSize}</strong>，
                本功能最大支持 <strong style={{ color: 'var(--color-on-surface)' }}>{info.maxSize}</strong>
              </>
            ) : (
              <>
                当前文件共 <strong style={{ color: 'var(--color-on-surface)' }}>{info.currentPages} 页</strong>，
                本功能最多支持 <strong style={{ color: 'var(--color-on-surface)' }}>{info.maxPages} 页</strong>
              </>
            )}
          </p>
        </div>
      </div>

      {/* 建议提示 */}
      <div
        className="flex gap-3 rounded-xl px-4 py-3"
        style={{ backgroundColor: 'var(--color-surface-container-low)' }}
      >
        <svg className="mt-0.5 shrink-0" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"
          style={{ color: 'var(--color-on-surface-variant)' }}>
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--color-on-surface-variant)' }}>
          建议调整文件内容后重新上传。
        </p>
      </div>

      {/* 操作按钮 */}
      <button
        onClick={onReselect}
        className="w-full cursor-pointer rounded-xl py-2.5 text-sm font-bold transition-all hover:opacity-90 active:scale-[0.98]"
        style={{
          backgroundColor: 'var(--color-primary)',
          color: 'var(--color-on-primary)',
          boxShadow: '0 4px 12px rgb(70 71 211 / 25%)',
        }}
      >
        重新选择文件
      </button>
    </div>
  );
}

/* ── 上传成功 · 选择操作 ─────────────────────────────────────── */

interface SuccessAreaProps {
  file: File;
  action: UploadAction;
  availableUnits?: number;
  pageCount?: number;
  analysisCost: number;
  isInsufficient: boolean;
  config: ScriptConfig;
  onActionChange: (a: UploadAction) => void;
  onConfigChange: (c: ScriptConfig) => void;
  onReselect: () => void;
  onRecharge?: () => void;
}

function SuccessArea({
  file,
  action,
  availableUnits,
  pageCount,
  analysisCost,
  isInsufficient,
  config,
  onActionChange,
  onConfigChange,
  onReselect,
  onRecharge,
}: SuccessAreaProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* 文件行 */}
      <div
        className="flex items-center gap-3 rounded-xl px-4 py-3"
        style={{
          backgroundColor: 'var(--color-surface-container-low)',
          border: '1px solid var(--color-surface-container-high)',
        }}
      >
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: 'var(--color-tertiary-container)', color: 'var(--color-on-tertiary-container)' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
            {file.name}
          </p>
          <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
            {formatBytes(file.size)} · 上传成功
          </p>
        </div>
        <button
          onClick={onReselect}
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-all hover:opacity-70"
          style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}
          aria-label="重新选择"
          title="重新选择文件"
        >
          <IconReplace />
        </button>
      </div>

      {/* 操作选择 */}
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.55 }}>
          选择处理方式
        </p>
        <div className="grid grid-cols-2 gap-3">
          <ActionCard
            selected={action === 'import'}
            disabled={false}
            onClick={() => onActionChange('import')}
            icon={<IconImport />}
            iconBg="var(--color-tertiary-container)"
            iconColor="var(--color-on-tertiary-container)"
            title="直接导入"
            description="无需智能解析，直接解析PPT备注或者手动添加讲稿"
            badge={
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                style={{ backgroundColor: 'var(--color-tertiary-container)', color: 'var(--color-on-tertiary-container)' }}
              >
                免费
              </span>
            }
          />

          <ActionCard
            selected={action === 'analyze'}
            disabled={false}
            onClick={() => onActionChange('analyze')}
            icon={<IconSparkle />}
            iconBg="var(--color-primary)"
            iconColor="var(--color-on-primary)"
            title="AI 智能解析"
            description="智能理解页面，按照要求结合PPT备注（如有），生成讲稿初稿"
            badge={
              <div className="flex flex-col gap-1">
                <span
                  className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{ backgroundColor: 'var(--color-surface-container-high)', color: 'var(--color-on-surface-variant)' }}
                >
                  <span style={{ color: 'var(--color-primary)' }}><IconBolt /></span>
                  预计 {analysisCost} 算力
                </span>
                {pageCount != null && (
                  <span className="text-[10px] leading-tight" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.6 }}>
                    5算力/页 × {pageCount}页
                  </span>
                )}
              </div>
            }
          />
        </div>
      </div>

      {/* 算力不足提示条 + 讲稿配置（选择解析时展开） */}
      {action === 'analyze' && (
        <>
          {isInsufficient && (
            <div
              className="flex items-center justify-between rounded-xl px-4 py-3"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--color-error) 6%, var(--color-surface-container-lowest))',
                border: '1px solid color-mix(in srgb, var(--color-error) 18%, transparent)',
              }}
            >
              <div className="flex items-center gap-2">
                <span style={{ color: 'var(--color-error)' }}><IconWarningSmall /></span>
                <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                  当前算力 <strong style={{ color: 'var(--color-on-surface)' }}>{availableUnits}</strong>，
                  AI 解析需 <strong style={{ color: 'var(--color-on-surface)' }}>{analysisCost}</strong> 算力
                </span>
              </div>
              {onRecharge && (
                <button
                  onClick={onRecharge}
                  className="cursor-pointer text-xs font-bold transition-all hover:opacity-70"
                  style={{ color: 'var(--color-primary)', whiteSpace: 'nowrap', marginLeft: '12px' }}
                >
                  去充值 →
                </button>
              )}
            </div>
          )}
          <ScriptConfigForm config={config} onChange={onConfigChange} />
        </>
      )}
    </div>
  );
}

/* ── 讲稿配置表单 ────────────────────────────────────────────── */

interface ScriptConfigFormProps {
  config: ScriptConfig;
  onChange: (c: ScriptConfig) => void;
}

function PillGroup<K extends keyof ScriptConfig>({
  label,
  options,
  value,
  configKey,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  configKey: K;
  onChange: (key: K, val: string) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold" style={{ color: 'var(--color-on-surface-variant)' }}>
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const selected = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(configKey, opt)}
              className="cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all"
              style={
                selected
                  ? { backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)' }
                  : {
                      backgroundColor: 'var(--color-surface-container)',
                      color: 'var(--color-on-surface-variant)',
                      border: '1px solid var(--color-surface-container-highest)',
                    }
              }
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ScriptConfigForm({ config, onChange }: ScriptConfigFormProps) {
  const set = <K extends keyof ScriptConfig>(key: K, val: string) =>
    onChange({ ...config, [key]: val });

  return (
    <div
      className="flex flex-col gap-4 rounded-lg p-4"
      style={{
        backgroundColor: 'var(--color-surface-container-low)',
        border: '1px solid var(--color-outline-variant)',
      }}
    >
      <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.55 }}>
        讲稿配置
      </p>

      {/* 讲稿场景 */}
      <PillGroup
        label="讲稿场景"
        options={['不限', '课堂教学', '商务演示', '员工培训', '演讲报告']}
        value={config.scene || '不限'}
        configKey="scene"
        onChange={set}
      />

      {/* 面向人群 */}
      <div>
        <p className="mb-2 text-xs font-semibold" style={{ color: 'var(--color-on-surface-variant)' }}>
          面向人群
        </p>
        <input
          type="text"
          value={config.audience}
          onChange={(e) => set('audience', e.target.value)}
          placeholder="如：初中生、产品经理、行业新人…"
          className="w-full rounded-lg px-3 py-2 text-xs outline-none transition-all"
          style={{
            backgroundColor: 'var(--color-surface-container-lowest)',
            border: '1px solid var(--color-surface-container-highest)',
            color: 'var(--color-on-surface)',
          }}
        />
      </div>

      {/* 讲稿风格 + 讲稿语言 */}
      <div className="grid grid-cols-2 gap-4 items-start">
        <PillGroup
          label="讲稿风格"
          options={['轻松通俗', '专业严谨', '生动故事', '简洁精炼']}
          value={config.style}
          configKey="style"
          onChange={set}
        />
        <PillGroup
          label="讲稿语言"
          options={['中文', '英文', '中英混合']}
          value={config.language}
          configKey="language"
          onChange={set}
        />
      </div>

      {/* 互动性 + 总演示时长 */}
      <div className="grid grid-cols-2 gap-4 items-start">
        <PillGroup
          label="互动性"
          options={['纯讲授', '适当互动', '高度互动']}
          value={config.interactivity}
          configKey="interactivity"
          onChange={set}
        />
        <div>
          <p className="mb-2 text-xs font-semibold" style={{ color: 'var(--color-on-surface-variant)' }}>
            总演示时长
            <span className="ml-1 font-normal opacity-50">可选 · 分钟</span>
          </p>
          {(() => {
            const val = Number(config.duration);
            const overLimit = config.duration !== '' && val > 50;
            return (
              <>
                <input
                  type="number"
                  min={1}
                  value={config.duration}
                  onChange={(e) => set('duration', e.target.value)}
                  placeholder="如：45"
                  className="w-full rounded-lg px-3 py-2 text-xs outline-none transition-all"
                  style={{
                    backgroundColor: overLimit ? '#fefce8' : 'var(--color-surface-container-lowest)',
                    border: `1px solid ${overLimit ? '#f59e0b' : 'var(--color-surface-container-highest)'}`,
                    color: 'var(--color-on-surface)',
                  }}
                />
                {overLimit ? (
                  <p className="mt-1 text-xs" style={{ color: '#b45309' }}>
                    演示时长不支持超过 50 分钟
                  </p>
                ) : (
                  <p className="mt-1 text-xs opacity-40" style={{ color: 'var(--color-on-surface-variant)' }}>
                    填写后 AI 将按每页时长控制字数
                  </p>
                )}
              </>
            );
          })()}
        </div>
      </div>

      {/* 补充说明 */}
      <div>
        <p className="mb-2 text-xs font-semibold" style={{ color: 'var(--color-on-surface-variant)' }}>
          补充说明
          <span className="ml-1 font-normal opacity-50">可选</span>
        </p>
        <textarea
          rows={2}
          value={config.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="其他希望 AI 注意的要求，如：多使用数据举例、避免行话…"
          className="w-full resize-none rounded-lg px-3 py-2 text-xs leading-relaxed outline-none transition-all"
          style={{
            backgroundColor: 'var(--color-surface-container-lowest)',
            border: '1px solid var(--color-surface-container-highest)',
            color: 'var(--color-on-surface)',
          }}
        />
      </div>
    </div>
  );
}

/* ── 操作选择卡片 ────────────────────────────────────────────── */

interface ActionCardProps {
  selected: boolean;
  disabled: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  badge: React.ReactNode;
}

function ActionCard({ selected, disabled, onClick, icon, iconBg, iconColor, title, description, badge }: ActionCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="relative flex flex-col items-start gap-2 rounded-lg p-3 text-left transition-all"
      style={{
        backgroundColor: selected ? 'rgb(79 70 229 / 3%)' : 'var(--color-surface-container-lowest)',
        border: selected ? '1.5px solid var(--color-primary)' : '1.5px solid var(--color-outline-variant)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {selected && (
        <span
          className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)' }}
        >
          <IconCheck />
        </span>
      )}
      <div
        className="flex h-9 w-9 items-center justify-center rounded-lg"
        style={{ backgroundColor: iconBg, color: iconColor }}
      >
        {icon}
      </div>
      <div>
        <p className="text-sm font-bold" style={{ color: 'var(--color-on-surface)' }}>{title}</p>
        <p className="mt-0.5 text-xs leading-snug" style={{ color: 'var(--color-on-surface-variant)' }}>
          {description}
        </p>
      </div>
      <div>{badge}</div>
    </button>
  );
}

/* ── 最近解析区块 ────────────────────────────────────────────── */

function relativeTime(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return '今天';
  if (days === 1) return '昨天';
  return `${days}天前`;
}

interface RecentHistoryProps {
  tasks: HistoryTask[];
  hasMore: boolean;
  onSelect?: (task: HistoryTask) => void;
  onViewAll?: () => void;
}

function RecentHistory({ tasks, hasMore, onSelect, onViewAll }: RecentHistoryProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="mt-4 flex flex-col gap-2">
      <p className="text-xs font-semibold" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.55 }}>
        最近解析
      </p>
      <div
        className="overflow-hidden rounded-xl"
        style={{ border: '1px solid var(--color-outline-variant)' }}
      >
        {tasks.map((task, idx) => {
          const isProcessing = task.status === 'processing';
          const isHovered = hoveredId === task.taskId && !isProcessing;
          return (
            <div
              key={task.taskId}
              onMouseEnter={() => !isProcessing && setHoveredId(task.taskId)}
              onMouseLeave={() => setHoveredId(null)}
              className="flex items-center gap-3 px-4 py-3 transition-colors"
              style={{
                borderTop: idx > 0 ? '1px solid var(--color-outline-variant)' : undefined,
                backgroundColor: isHovered ? 'var(--color-surface-container-low)' : 'var(--color-surface-container-lowest)',
                cursor: isProcessing ? 'default' : 'pointer',
              }}
            >
              {/* 左侧状态标识 */}
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                style={{
                  backgroundColor: isProcessing
                    ? 'var(--color-surface-container)'
                    : task.action === 'analyze'
                    ? 'color-mix(in srgb, var(--color-primary) 12%, transparent)'
                    : 'var(--color-surface-container)',
                  color: isProcessing
                    ? 'var(--color-on-surface-variant)'
                    : task.action === 'analyze'
                    ? 'var(--color-primary)'
                    : 'var(--color-on-surface-variant)',
                }}
              >
                {isProcessing ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"
                    style={{ animation: 'spin 1.2s linear infinite' }}>
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" strokeDasharray="28 56" strokeLinecap="round" />
                  </svg>
                ) : task.action === 'analyze' ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M12 2l1.8 5.4L19.2 9l-5.4 1.8L12 16.2l-1.8-5.4L4.8 9l5.4-1.8L12 2z" fill="currentColor" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                    <path d="M14 2v6h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                )}
              </div>

              {/* 文件名 */}
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-sm font-medium"
                  style={{ color: 'var(--color-on-surface)' }}
                >
                  {task.fileName}
                </p>
                <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.6 }}>
                  {task.action === 'analyze' ? 'AI 智能解析' : '直接导入'}
                </p>
              </div>

              {/* 右侧：进行中显示状态文字，已完成 hover 时显示「选用」按钮 */}
              <div className="shrink-0">
                {isProcessing ? (
                  <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.6 }}>
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: 'var(--color-primary)', animation: 'pulse 1.2s ease-in-out infinite' }}
                    />
                    解析中…
                  </span>
                ) : isHovered ? (
                  <button
                    onClick={() => onSelect?.(task)}
                    className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all hover:opacity-90 active:scale-95"
                    style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)' }}
                  >
                    选用
                  </button>
                ) : (
                  <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.5 }}>
                    {relativeTime(task.createdAt)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 查看全部 */}
      {(hasMore || tasks.length > 0) && onViewAll && (
        <div className="flex justify-end">
          <button
            onClick={onViewAll}
            className="cursor-pointer text-xs transition-all hover:opacity-70"
            style={{ color: 'var(--color-primary)' }}
          >
            查看全部历史 →
          </button>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
      `}</style>
    </div>
  );
}

/* ── 动态加载点 ─────────────────────────────────────────────── */

function LoadingDots() {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block h-1.5 w-1.5 rounded-full"
          style={{
            backgroundColor: 'var(--color-primary)',
            animation: `dot-bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
      <style>{`
        @keyframes dot-bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>
    </span>
  );
}
