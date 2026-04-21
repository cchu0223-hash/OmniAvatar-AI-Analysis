/**
 * 文件上传 API — Mock（前端联调用，无需后端）
 */

import type { UploadFileResponse } from './types';

/** 模拟上传：逐步推进进度，1.5s 后返回 */
export const uploadFile = (
  file: File,
  onProgress?: (progress: number) => void
): Promise<UploadFileResponse> => {
  return new Promise((resolve) => {
    let progress = 0;
    const timer = setInterval(() => {
      progress = Math.min(progress + 20, 100);
      onProgress?.(progress);
      if (progress >= 100) {
        clearInterval(timer);
        resolve({
          fileId: `mock-file-${Date.now()}`,
          fileName: file.name,
          pageCount: 12,
          fileSize: file.size,
        });
      }
    }, 300);
  });
};
