/**
 * API 类型定义
 */

// ============ 文件上传 ============

export interface UploadFileResponse {
  fileId: string;
  fileName: string;
  pageCount: number;
  fileSize: number;
}

// ============ 解析任务 ============

export type AnalysisAction = 'import' | 'analyze';

export interface ScriptConfig {
  scene: string;        // 讲稿场景
  audience: string;     // 面向人群
  style: string;        // 讲稿风格
  language: string;     // 讲稿语言（中文 / 英文 / 中英混合）
  duration: string;     // 总演示时长（分钟，可选）
  interactivity: string;// 互动性
  notes: string;        // 补充说明（可选）
}

export interface CreateAnalysisTaskRequest {
  fileId: string;
  action: AnalysisAction;
  config?: ScriptConfig;
}

export interface CreateAnalysisTaskResponse {
  taskId: string;
}

// ============ 任务状态 ============

export type TaskStatus = 'processing' | 'done' | 'failed' | 'timeout';

export interface PageScript {
  pageNumber: number;
  script: string;
  status: 'success' | 'failed';
  errorMessage?: string;
}

export interface TaskStatusResponse {
  taskId: string;
  status: TaskStatus;
  progress: number;
  currentPage?: number;
  totalPages: number;
  results?: PageScript[];
  errorMessage?: string;
}

// ============ 反馈提交 ============

export interface SubmitFeedbackRequest {
  taskId: string;
  rating: number;
  feedback?: string;
}

// ============ 确认讲稿 ============

export interface ConfirmScriptsRequest {
  taskId: string;
  scripts: PageScript[];
}

// ============ 历史任务 ============

export type HistoryTaskStatus = 'processing' | 'done' | 'failed';

export interface HistoryTask {
  taskId: string;
  fileName: string;
  action: AnalysisAction;
  status: HistoryTaskStatus;
  createdAt: string; // ISO date string
  progress?: number; // 0-100，仅 processing 时有效
}

// ============ 通用响应 ============

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

export interface ApiError {
  code: number;
  message: string;
}
