import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UploadModal, { type UploadResult } from '@/components/UploadModal';
import ProgressModal, { DEMO_SCRIPTS, type ProgressStatus, type SlideScript } from '@/components/ProgressModal';
import HistoryModal from '@/components/HistoryModal';
import type { HistoryTask } from '@/api/types';
import { getTaskStatus } from '@/api/analysis';
import { submitFeedback, confirmScripts } from '@/api/analysis';
import { useAnalysisStore } from '@/stores/analysisStore';
import type { PageScript } from '@/api/types';

/* ══════════════════════════════════════════════════════════════
   Demo 配置
   ══════════════════════════════════════════════════════════════ */

/** 主流程步骤 key */
type FlowKey = 'flow-upload' | 'flow-progress' | 'flow-done';

/** 独立异常展示 key */
type ExcKey = 'exc-overlimit' | 'exc-insufficient' | 'exc-disconnected' | 'exc-failed' | 'exc-timeout';

type DemoKey = FlowKey | ExcKey;

const FLOW_DEMOS: { key: FlowKey; label: string }[] = [
  { key: 'flow-upload',    label: '① 上传文件' },
  { key: 'flow-progress',  label: '② 解析中'   },
  { key: 'flow-done',      label: '③ 解析完成' },
];

const EXC_DEMOS: { key: ExcKey; label: string }[] = [
  { key: 'exc-overlimit',    label: '超页限制'   },
  { key: 'exc-insufficient', label: '算力不足'   },
  { key: 'exc-disconnected', label: '网络断开'   },
  { key: 'exc-timeout',      label: '解析超时'   },
  { key: 'exc-failed',       label: '全部失败'   },
];

/* ── 进度弹窗 demo 基础数据 ─────────────────────────────────── */

const PROGRESS_CFG: Record<string, {
  status: ProgressStatus;
  currentPage: number;
  totalPages: number;
  elapsedSeconds?: number;
  consumedUnits?: number;
  failedPages?: number;
}> = {
  'flow-progress':   { status: 'processing',  currentPage: 7,  totalPages: 15, elapsedSeconds: 84 },
  'flow-done':       { status: 'done',         currentPage: 15, totalPages: 15, elapsedSeconds: 323, consumedUnits: 100, failedPages: 1 },
  'exc-disconnected':{ status: 'disconnected', currentPage: 7,  totalPages: 15, elapsedSeconds: 84 },
  'exc-failed':      { status: 'failed',       currentPage: 0,  totalPages: 15 },
  'exc-timeout':     { status: 'timeout',      currentPage: 4,  totalPages: 15, elapsedSeconds: 620 },
};

/* ══════════════════════════════════════════════════════════════
   Home
   ══════════════════════════════════════════════════════════════ */

export default function Home() {
  const navigate = useNavigate();

  /* ── store（真实数据） ── */
  const storeCurrentPage = useAnalysisStore((s) => s.currentPage);
  const storeTotalPages  = useAnalysisStore((s) => s.totalPages);

  /* ── 当前激活的 demo 按钮 ── */
  const [demo, setDemo] = useState<DemoKey>('flow-upload');

  /* ── 弹窗开关 ── */
  const [modalOpen, setModalOpen] = useState(true);

  /* ── 历史弹窗 ── */
  const [historyOpen, setHistoryOpen] = useState(false);

  /* ── 当前展示哪个弹窗 ── */
  const [activeModal, setActiveModal] = useState<'upload' | 'progress'>('upload');

  /* ── 进度弹窗状态 ── */
  const [progressStatus, setProgressStatus] = useState<ProgressStatus>('processing');

  /* ── 关闭后的结果文字 ── */
  const [closedMsg, setClosedMsg] = useState<string | null>(null);

  /* ── Toast ── */
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  };

  /* ── 进度弹窗讲稿（流式追加演示） ── */
  const [visibleScripts, setVisibleScripts] = useState<SlideScript[]>(DEMO_SCRIPTS.slice(0, 1));
  const scriptTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* ── 切换 demo ── */
  const switchDemo = (key: DemoKey) => {
    setDemo(key);
    setModalOpen(true);
    setClosedMsg(null);

    if (key === 'flow-upload' || key === 'exc-overlimit' || key === 'exc-insufficient') {
      setActiveModal('upload');
    } else {
      setActiveModal('progress');
      const cfg = PROGRESS_CFG[key];
      setProgressStatus(cfg?.status ?? 'processing');
      setVisibleScripts(key === 'exc-failed' ? [] : DEMO_SCRIPTS.slice(0, 7));
    }
  };

  /* ── processing 下逐步追加讲稿 ── */
  useEffect(() => {
    if (activeModal !== 'progress' || progressStatus !== 'processing' || !modalOpen) return;
    setVisibleScripts(DEMO_SCRIPTS.slice(0, 1));
    let idx = 1;
    scriptTimerRef.current = setInterval(() => {
      idx++;
      setVisibleScripts(DEMO_SCRIPTS.slice(0, idx));
      if (idx >= DEMO_SCRIPTS.length) clearInterval(scriptTimerRef.current!);
    }, 3000);
    return () => clearInterval(scriptTimerRef.current!);
  }, [activeModal, progressStatus, modalOpen, demo]);

  /* ── 主流程：processing 5s 后自动进入 done ── */
  const autoDoneRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (activeModal !== 'progress' || progressStatus !== 'processing' || !modalOpen || demo !== 'flow-progress') return;
    autoDoneRef.current = setTimeout(() => {
      setProgressStatus('done');
      setVisibleScripts(DEMO_SCRIPTS);
      setDemo('flow-done');
    }, 5000);
    return () => { if (autoDoneRef.current) clearTimeout(autoDoneRef.current); };
  }, [activeModal, progressStatus, modalOpen, demo]);

  /* ── UploadModal 配置（按当前 demo key） ── */
  const uploadConfig = (() => {
    if (demo === 'exc-overlimit')    return { initialStep: 'overlimit' as const, availableUnits: 500, overLimitInfo: { reason: 'pages' as const, currentPages: 82, maxPages: 80 } };
    if (demo === 'exc-insufficient') return { initialStep: 'success'  as const, availableUnits: 60 };
    return                                  { initialStep: 'select'   as const, availableUnits: 500 };
  })();

  /* ── ProgressModal 配置 ── */
  const progressCfg = PROGRESS_CFG[demo] ?? PROGRESS_CFG['flow-progress'];
  const progressScripts = progressStatus === 'failed' ? [] : visibleScripts;

  // 真实流程用 store 数据，demo 流程用 progressCfg
  const isRealFlow = demo === 'flow-progress' && storeTotalPages > 0;
  const displayCurrentPage = isRealFlow ? storeCurrentPage : progressCfg.currentPage;
  const displayTotalPages  = isRealFlow ? storeTotalPages  : progressCfg.totalPages;

  /* ── 关闭处理 ── */
  const closeModal = (msg?: string) => {
    setModalOpen(false);
    setClosedMsg(msg ?? null);
  };

  /* ── 上传完成 → 如果选 analyze，切换到 progress 并启动轮询 ── */
  const handleUploadSuccess = (result: UploadResult) => {
    if (result.action === 'analyze') {
      setDemo('flow-progress');
      setActiveModal('progress');
      setProgressStatus('processing');
      setVisibleScripts([]);
      setModalOpen(true);
      setClosedMsg(null);

      // 启动轮询
      startPolling();
    } else {
      closeModal(`已导入「${result.name}」，可在讲稿编辑器中手动填写`);
    }
  };

  /* ── 轮询任务状态 ── */
  const pollingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startPolling = () => {
    const store = useAnalysisStore.getState();
    const taskId = store.taskId;
    if (!taskId) return;

    const poll = async () => {
      try {
        const status = await getTaskStatus(taskId);
        store.applyTaskStatus(status);

        // 映射到 ProgressStatus
        const mappedStatus: ProgressStatus =
          status.status === 'processing' ? 'processing' :
          status.status === 'done'       ? 'done'       :
          status.status === 'failed'     ? 'failed'     :
          status.status === 'timeout'    ? 'timeout'    : 'processing';

        setProgressStatus(mappedStatus);

        // 映射 scripts
        if (status.results) {
          const mapped: SlideScript[] = status.results.map((r) => ({
            page: r.pageNumber,
            content: r.script,
            failed: r.status === 'failed',
          }));
          setVisibleScripts(mapped);
        }

        // 完成或失败时停止轮询
        if (status.status !== 'processing') {
          stopPolling();
        }
      } catch (err) {
        // 网络错误 → disconnected
        setProgressStatus('disconnected');
      }
    };

    // 立即执行一次
    poll();

    // 每 2s 轮询
    pollingTimerRef.current = setInterval(poll, 2000);
  };

  const stopPolling = () => {
    if (pollingTimerRef.current) {
      clearInterval(pollingTimerRef.current);
      pollingTimerRef.current = null;
    }
  };

  // 组件卸载时停止轮询
  useEffect(() => {
    return () => stopPolling();
  }, []);

  /* ── 进度弹窗确认（done/editing 都直接确认） ── */
  const handleProgressConfirm = async (scripts: SlideScript[]) => {
    const taskId = useAnalysisStore.getState().taskId;
    if (taskId) {
      try {
        const pages: PageScript[] = scripts.map((s) => ({
          pageNumber: s.page,
          script: s.content,
          status: s.failed ? 'failed' : 'success',
        }));
        await confirmScripts({ taskId, scripts: pages });
      } catch {
        // 确认失败不阻断流程，后续可重试
      }
    }
    closeModal('讲稿已确认，开始写入各页片段…');
  };

  /* ── 历史任务「选用」── */
  const handleSelectHistory = (_task: HistoryTask) => {
    setHistoryOpen(false);
    closeModal('已选用历史解析结果，正在跳转…');
    // 实际联调时：navigate(`/drafts/${_task.taskId}`)
  };

  /* ── 评分反馈提交 ── */
  const handleFeedback = async (rating: number, feedback?: string) => {
    const taskId = useAnalysisStore.getState().taskId;
    if (!taskId) return;
    try {
      await submitFeedback({ taskId, rating, feedback });
    } catch {
      // 静默失败，不影响用户体验
    }
  };

  const scriptsFordisplay = progressScripts;

  return (
    <div className="relative min-h-screen" style={{ backgroundColor: 'var(--color-surface)' }}>

      {/* ══ 底部切换工具栏 ══ */}
      <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
        <div
          className="flex items-center gap-1 rounded-2xl px-2 py-2"
          style={{
            backgroundColor: 'var(--color-surface-container-lowest)',
            border: '1px solid var(--color-outline-variant)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          {/* 主流程 */}
          <span
            className="px-2 text-[10px] font-semibold uppercase tracking-wider opacity-40"
            style={{ color: 'var(--color-on-surface-variant)' }}
          >
            主流程
          </span>
          {FLOW_DEMOS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => switchDemo(key)}
              className="cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all"
              style={
                demo === key
                  ? { backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)' }
                  : { color: 'var(--color-on-surface-variant)' }
              }
            >
              {label}
            </button>
          ))}

          {/* 分隔线 */}
          <span className="mx-1.5 h-4 w-px opacity-20" style={{ backgroundColor: 'var(--color-outline)' }} />

          {/* 异常界面 */}
          <span
            className="px-2 text-[10px] font-semibold uppercase tracking-wider opacity-40"
            style={{ color: 'var(--color-on-surface-variant)' }}
          >
            异常
          </span>
          {EXC_DEMOS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => switchDemo(key)}
              className="cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all"
              style={
                demo === key
                  ? { backgroundColor: 'var(--color-error)', color: 'var(--color-on-error)' }
                  : { color: 'var(--color-on-surface-variant)' }
              }
            >
              {label}
            </button>
          ))}
          {/* 服务不可用：单独触发 toast */}
          <button
            onClick={() => showToast('当前服务不可用，建议稍后重试')}
            className="cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all"
            style={{ color: 'var(--color-on-surface-variant)' }}
          >
            服务不可用
          </button>
        </div>
      </div>

      {/* ══ Toast ══ */}
      {toast && (
        <div
          className="fixed left-1/2 top-8 z-[100] -translate-x-1/2 flex items-center gap-2.5 rounded-xl px-5 py-3 text-sm font-medium"
          style={{
            backgroundColor: 'var(--color-inverse-surface)',
            color: '#f4f1ff',
            boxShadow: '0 8px 24px rgb(0 0 0 / 20%)',
            animation: 'toast-in 0.2s ease',
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {toast}
        </div>
      )}
      <style>{`@keyframes toast-in { from { opacity:0; transform:translate(-50%,-8px) } to { opacity:1; transform:translate(-50%,0) } }`}</style>

      {/* ══ 弹窗关闭后的占位提示 ══ */}
      {!modalOpen && (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4">
          {closedMsg && (
            <div
              className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium"
              style={{
                backgroundColor: 'var(--color-surface-container-lowest)',
                color: 'var(--color-on-surface-variant)',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"
                style={{ color: 'var(--color-tertiary)', flexShrink: 0 }}>
                <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {closedMsg}
            </div>
          )}
          <button
            onClick={() => switchDemo(demo)}
            className="cursor-pointer rounded-xl px-8 py-3 text-sm font-bold transition-all hover:opacity-90 active:scale-95"
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-on-primary)',
            }}
          >
            重新打开
          </button>
        </div>
      )}

      {/* ══ 上传弹窗 ══ */}
      {activeModal === 'upload' && (
        <UploadModal
          open={modalOpen}
          {...uploadConfig}
          pageCount={20}
          onClose={() => closeModal()}
          onSuccess={handleUploadSuccess}
          onRecharge={() => alert('跳转充值页')}
          onSelectHistory={handleSelectHistory}
          onViewAllHistory={() => setHistoryOpen(true)}
        />
      )}

      {/* ══ 历史弹窗 ══ */}
      <HistoryModal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onSelect={handleSelectHistory}
      />

      {/* ══ 进度弹窗 ══ */}
      {activeModal === 'progress' && (
        <ProgressModal
          open={modalOpen}
          status={progressStatus}
          scripts={scriptsFordisplay}
          currentPage={displayCurrentPage}
          totalPages={displayTotalPages}
          elapsedSeconds={progressCfg.elapsedSeconds}
          consumedUnits={progressCfg.consumedUnits}
          failedPages={progressCfg.failedPages}
          onClose={() => closeModal()}
          onGoToProfile={() => navigate('/drafts')}
          onRetry={() => {
            setActiveModal('upload');
            setDemo('flow-upload');
            setProgressStatus('processing');
            setVisibleScripts([]);
          }}
          onConfirm={handleProgressConfirm}
          onFeedback={handleFeedback}
        />
      )}
    </div>
  );
}
