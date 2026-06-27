export type UploadStatus = "ready" | "uploading" | "done" | "error" | "canceled";

export interface UploadItem {
  /** 클라이언트 측 고유 키 */
  key: string;
  file: File;
  status: UploadStatus;
  progress: number;
  /** 업로드 성공 시 파이프라인이 부여한 문서 ID */
  documentId?: string;
  /** 실패 시 에러 메시지 */
  error?: string;
  /** 취소용 컨트롤러 */
  controller?: AbortController;
}
