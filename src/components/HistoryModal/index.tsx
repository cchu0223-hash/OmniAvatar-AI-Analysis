import { useEffect, useState } from 'react';
import { getHistoryTasks } from '@/api/analysis';
import type { HistoryTask } from '@/api/types';

/* ── Icons ──────────────────────────────────────────────────── */

const IconClose = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const IconSparkle = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2l1.8 5.4L19.2 9l-5.4 1.8L12 16.2l-1.8-5.4L4.8 9l5.4-1.8L12 2z" fill="currentColor" />
  </svg>
);

const IconFile = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M14 2v6h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/* ── 工具函数 ────────────────────────────────────────────────── */

function formatDate(isoDate: string): string {
  const d = new Date(isoDate);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/* ── Props ──────────────────────────────────────────────────── */

interface HistoryModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (task: HistoryTask) => void;
}

/* ── 主组件 ─────────────────────────────────────────────────── */

export default function HistoryModal({ open, onClose, onSelect }: HistoryModalProps) {
  const [tasks, setTasks] = useState<HistoryTask[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      getHistoryTasks().then(setTasks).catch(() => {});
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="relative flex max-h-[80vh] w-[480px] max-w-[calc(100vw-32px)] flex-col rounded-xl overflow-hidden"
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
            解析历史
          </h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-all hover:opacity-70"
            style={{ color: 'var(--color-on-surface-variant)' }}
            aria-label="关闭"
          >
            <IconClose />
          </button>
        </div>

        {/* 列表 */}
        <div className="flex-1 overflow-y-auto">
          {tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-16">
              <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.5 }}>
                暂无解析历史
              </p>
            </div>
          ) : (
            tasks.map((task, idx) => {
              const isProcessing = task.status === 'processing';
              const isHovered = hoveredId === task.taskId && !isProcessing;

              return (
                <div
                  key={task.taskId}
                  onMouseEnter={() => !isProcessing && setHoveredId(task.taskId)}
                  onMouseLeave={() => setHoveredId(null)}
                  className="flex items-center gap-3 px-6 py-4 transition-colors"
                  style={{
                    borderTop: idx > 0 ? '1px solid var(--color-outline-variant)' : undefined,
                    backgroundColor: isHovered ? 'var(--color-surface-container-low)' : 'transparent',
                    cursor: isProcessing ? 'default' : 'pointer',
                  }}
                >
                  {/* 左侧图标 */}
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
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
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"
                        style={{ animation: 'spin 1.2s linear infinite' }}>
                        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" strokeDasharray="28 56" strokeLinecap="round" />
                      </svg>
                    ) : task.action === 'analyze' ? (
                      <IconSparkle />
                    ) : (
                      <IconFile />
                    )}
                  </div>

                  {/* 文件信息 */}
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-sm font-medium"
                      style={{ color: 'var(--color-on-surface)' }}
                    >
                      {task.fileName}
                    </p>
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.6 }}>
                      {task.action === 'analyze' ? 'AI 智能解析' : '直接导入'}
                      {' · '}
                      {isProcessing ? '解析中…' : formatDate(task.createdAt)}
                    </p>
                  </div>

                  {/* 右侧操作区 */}
                  <div className="shrink-0 w-16 flex justify-end">
                    {isProcessing ? (
                      <span className="flex items-center gap-1.5">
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
                      </span>
                    ) : isHovered ? (
                      <button
                        onClick={() => onSelect(task)}
                        className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all hover:opacity-90 active:scale-95"
                        style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)' }}
                      >
                        选用
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes dot-bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
