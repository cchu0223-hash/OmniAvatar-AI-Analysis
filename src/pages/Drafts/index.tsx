import { useState } from 'react';

/* ── Types ──────────────────────────────────────────────────── */

type DraftStatus = 'processing' | 'completed' | 'failed';
type DraftTab = 'synthesis' | 'broadcast' | 'multi';

interface Draft {
  id: string;
  name: string;
  status: DraftStatus;
  updatedAt: string;
  currentPage?: number;
  totalPages?: number;
  elapsedSeconds?: number;
}

/* ── Mock Data ──────────────────────────────────────────────── */

const MOCK_DRAFTS: Draft[] = [
  { id: '1', name: '未命名_20260415', status: 'completed', updatedAt: '2026-04-15 17:35:35' },
  { id: '2', name: '未命名_20251119', status: 'completed', updatedAt: '2025-11-19 18:23:30' },
  { id: '3', name: '未命名_202584', status: 'processing', updatedAt: '2025-08-04 13:59:03', currentPage: 7, totalPages: 15, elapsedSeconds: 84 },
  { id: '4', name: '非会员制作视频体验-1', status: 'completed', updatedAt: '2025-08-04 13:58:13' },
];

/* ── 工具函数 ──────────────────────────────────────────────── */

function estimateRemaining(current: number, total: number, elapsed: number): string {
  if (current === 0) return '计算中…';
  const remaining = Math.round((elapsed / current) * (total - current));
  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  return m > 0 ? `约 ${m} 分 ${s} 秒` : `约 ${s} 秒`;
}

const TABS: { key: DraftTab; label: string }[] = [
  { key: 'synthesis', label: '合成配音' },
  { key: 'broadcast', label: '播报视频' },
  { key: 'multi',     label: '多轨视频' },
];

/* ── Component ──────────────────────────────────────────────── */

export default function Drafts() {
  const [drafts] = useState<Draft[]>(MOCK_DRAFTS);
  const [activeTab, setActiveTab] = useState<DraftTab>('broadcast');

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-8">
      {/* Tab 栏 */}
      <div className="mb-6 flex items-center gap-8 border-b" style={{ borderColor: 'var(--color-outline-variant)' }}>
        {TABS.map(({ key, label }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className="pb-3 text-base font-medium transition-colors"
              style={{
                color: active ? 'var(--color-primary)' : 'var(--color-on-surface-variant)',
                borderBottom: active ? '2px solid var(--color-primary)' : '2px solid transparent',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* 表头 */}
      <div
        className="mb-4 flex items-center rounded-lg px-6 py-3 text-sm font-medium"
        style={{ color: 'var(--color-on-surface-variant)', backgroundColor: 'var(--color-surface-container-low)' }}
      >
        <div className="flex-1">序号/草稿名称</div>
        <div className="w-[200px] text-center">操作</div>
      </div>

      {/* 列表 */}
      <div className="space-y-4">
        {drafts.map((draft, index) => (
          <div
            key={draft.id}
            className="flex items-center rounded-lg px-6 py-6 transition-shadow hover:shadow-md"
            style={{
              backgroundColor: 'var(--color-surface-container-lowest)',
              border: '1px solid var(--color-outline-variant)',
            }}
          >
            {draft.status === 'processing' ? (
              /* 解析中：只读，无操作按钮 */
              <div className="flex flex-1 flex-col gap-2.5">
                {/* 第一行：标签 + 名称 + 提交时间 */}
                <div className="flex items-center gap-3">
                  <span
                    className="shrink-0 rounded px-2 py-0.5 text-xs font-medium"
                    style={{ backgroundColor: 'rgb(70 71 211 / 8%)', color: 'var(--color-primary)' }}
                  >
                    正在解析中
                  </span>
                  <span className="text-base font-medium" style={{ color: 'var(--color-on-surface)' }}>
                    {draft.name}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.5 }}>
                    提交时间：{draft.updatedAt}
                  </span>
                </div>
                {/* 第二行：进度条 + 进度文字 */}
                {draft.currentPage != null && draft.totalPages != null && (
                  <div className="flex items-center gap-3">
                    <div
                      className="h-1.5 flex-1 overflow-hidden rounded-full"
                      style={{ backgroundColor: 'var(--color-surface-container-high)' }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.round((draft.currentPage / draft.totalPages) * 100)}%`,
                          background: 'linear-gradient(90deg, var(--color-primary), var(--color-primary-container))',
                          animation: 'pulse-bar 2s ease-in-out infinite',
                        }}
                      />
                    </div>
                    <span className="shrink-0 text-xs tabular-nums" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.6 }}>
                      {draft.currentPage} / {draft.totalPages} 页
                      {draft.elapsedSeconds != null && (
                        <> &nbsp;·&nbsp; 预计剩余 {estimateRemaining(draft.currentPage, draft.totalPages, draft.elapsedSeconds)}</>
                      )}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* 左侧：序号 + 名称 */}
                <div className="flex-1">
                  <div className="mb-2 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                    {index + 1} &nbsp;·&nbsp; 最近更新：{draft.updatedAt}
                  </div>
                  <span className="text-base font-medium" style={{ color: 'var(--color-on-surface)' }}>
                    {draft.name}
                  </span>
                </div>

                {/* 右侧：操作按钮 */}
                <div className="flex w-[200px] items-center justify-center gap-3">
                  <button
                    className="cursor-pointer rounded-lg px-6 py-2 text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
                    style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)' }}
                  >
                    编辑
                  </button>
                  <button
                    className="cursor-pointer rounded-lg px-6 py-2 text-sm font-semibold transition-all active:scale-95 hover:opacity-80"
                    style={{
                      border: '1px solid var(--color-outline-variant)',
                      color: 'var(--color-on-surface-variant)',
                      backgroundColor: 'transparent',
                    }}
                  >
                    删除
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
      <style>{`@keyframes pulse-bar { 0%,100%{opacity:1} 50%{opacity:.7} }`}</style>
    </div>
  );
}
