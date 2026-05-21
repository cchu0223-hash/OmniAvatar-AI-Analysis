/**
 * 解析任务 API — Mock（前端联调用，无需后端）
 */

import type {
  CreateAnalysisTaskRequest,
  CreateAnalysisTaskResponse,
  TaskStatusResponse,
  SubmitFeedbackRequest,
  ConfirmScriptsRequest,
  HistoryTask,
} from './types';

/** 每个 taskId 的轮询计数，用于模拟进度推进 */
const pollCount: Record<string, number> = {};

/** 每个 taskId 对应的创建参数，用于 mock 时读取语言配置 */
const taskConfig: Record<string, CreateAnalysisTaskRequest> = {};

/** 创建解析任务 — 立即返回 mock taskId */
export const createAnalysisTask = (
  data: CreateAnalysisTaskRequest
): Promise<CreateAnalysisTaskResponse> => {
  const taskId = `mock-task-${Date.now()}`;
  taskConfig[taskId] = data;
  return Promise.resolve({ taskId });
};

/** 查询任务状态 — 每次轮询推进 2 页，共 12 页，约 12s 后 done */
export const getTaskStatus = (taskId: string): Promise<TaskStatusResponse> => {
  pollCount[taskId] = (pollCount[taskId] ?? 0) + 1;
  const currentPage = Math.min(pollCount[taskId] * 2, 12);
  const isDone = currentPage >= 12;

  const language = taskConfig[taskId]?.config?.language ?? '中文';
  const mockScript = (i: number) => {
    if (language === '英文') return `Page ${i + 1} mock script content for frontend verification.`;
    if (language === '中英混合') return `第 ${i + 1} 页 / Page ${i + 1}: Mock script content，仅供前端流程验证使用。`;
    return `第 ${i + 1} 页 Mock 讲稿内容，仅供前端流程验证使用。`;
  };

  return Promise.resolve({
    taskId,
    status: isDone ? 'done' : 'processing',
    progress: Math.round((currentPage / 12) * 100),
    currentPage,
    totalPages: 12,
    results: isDone
      ? Array.from({ length: 12 }, (_, i) => ({
          pageNumber: i + 1,
          script: mockScript(i),
          status: 'success' as const,
        }))
      : undefined,
  });
};

/** 提交评分和反馈 — 静默成功 */
export const submitFeedback = (_data: SubmitFeedbackRequest): Promise<void> => {
  return Promise.resolve();
};

/** 确认讲稿 — 静默成功 */
export const confirmScripts = (_data: ConfirmScriptsRequest): Promise<void> => {
  return Promise.resolve();
};

/** 获取历史任务列表 — Mock */
export const getHistoryTasks = (): Promise<HistoryTask[]> => {
  return Promise.resolve([
    {
      taskId: 'hist-1',
      fileName: '讯飞智作-产品介绍2024.pptx',
      action: 'analyze',
      status: 'processing',
      createdAt: new Date().toISOString(),
      progress: 60,
    },
    {
      taskId: 'hist-2',
      fileName: '季度业务复盘报告.pptx',
      action: 'analyze',
      status: 'done',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      taskId: 'hist-3',
      fileName: '新员工入职培训材料.pptx',
      action: 'analyze',
      status: 'done',
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      taskId: 'hist-4',
      fileName: '2024年终总结.pdf',
      action: 'import',
      status: 'done',
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    },
    {
      taskId: 'hist-5',
      fileName: '产品路线图规划.pptx',
      action: 'analyze',
      status: 'done',
      createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    },
  ]);
};
