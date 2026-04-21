/**
 * 解析任务状态管理（Zustand）
 */

import { create } from 'zustand';
import type { TaskStatusResponse, PageScript } from '../api/types';

type AnalysisPhase =
  | 'idle'
  | 'uploading'
  | 'creating'
  | 'polling'
  | 'done'
  | 'failed'
  | 'timeout'
  | 'disconnected';

interface AnalysisState {
  // 文件信息
  fileId: string | null;
  fileName: string | null;
  pageCount: number | null;
  uploadProgress: number;

  // 任务信息
  taskId: string | null;
  phase: AnalysisPhase;
  currentPage: number;
  totalPages: number;
  elapsedSeconds: number;
  scripts: PageScript[];
  errorMessage: string | null;

  // 轮询控制
  pollingTimer: ReturnType<typeof setInterval> | null;

  // Actions
  setUploadProgress: (progress: number) => void;
  setFileInfo: (fileId: string, fileName: string, pageCount: number) => void;
  setTaskId: (taskId: string) => void;
  setPhase: (phase: AnalysisPhase) => void;
  applyTaskStatus: (status: TaskStatusResponse) => void;
  setPollingTimer: (timer: ReturnType<typeof setInterval> | null) => void;
  stopPolling: () => void;
  reset: () => void;
}

const initialState = {
  fileId: null,
  fileName: null,
  pageCount: null,
  uploadProgress: 0,
  taskId: null,
  phase: 'idle' as AnalysisPhase,
  currentPage: 0,
  totalPages: 0,
  elapsedSeconds: 0,
  scripts: [],
  errorMessage: null,
  pollingTimer: null,
};

export const useAnalysisStore = create<AnalysisState>((set, get) => ({
  ...initialState,

  setUploadProgress: (progress) => set({ uploadProgress: progress }),

  setFileInfo: (fileId, fileName, pageCount) =>
    set({ fileId, fileName, pageCount }),

  setTaskId: (taskId) => set({ taskId }),

  setPhase: (phase) => set({ phase }),

  applyTaskStatus: (status) => {
    const phase: AnalysisPhase =
      status.status === 'processing' ? 'polling' :
      status.status === 'done'       ? 'done'    :
      status.status === 'failed'     ? 'failed'  :
      status.status === 'timeout'    ? 'timeout' : 'polling';

    set({
      phase,
      currentPage: status.currentPage ?? 0,
      totalPages: status.totalPages,
      scripts: status.results ?? [],
      errorMessage: status.errorMessage ?? null,
    });
  },

  setPollingTimer: (timer) => set({ pollingTimer: timer }),

  stopPolling: () => {
    const { pollingTimer } = get();
    if (pollingTimer) {
      clearInterval(pollingTimer);
      set({ pollingTimer: null });
    }
  },

  reset: () => {
    get().stopPolling();
    set(initialState);
  },
}));
