// 파일 업로드 API 레이어.
//
// 현재는 mock 구현으로, 실제 네트워크 전송 없이 업로드 진행률과 완료를 시뮬레이션합니다.
// 추후 파이프라인 수신 엔드포인트가 준비되면 아래 `uploadFile` 내부만 실제
// fetch/XHR 호출로 교체하면 됩니다. (예: VITE_UPLOAD_ENDPOINT 환경변수 사용)

export interface UploadResult {
  /** 파이프라인이 부여한 문서/작업 식별자 (mock 에서는 임의 생성) */
  id: string;
  /** 파이프라인 접수 시각 (ISO) */
  acceptedAt: string;
}

export interface UploadHandlers {
  /** 0~100 진행률 콜백 */
  onProgress?: (percent: number) => void;
  /** 업로드 취소용 AbortSignal */
  signal?: AbortSignal;
}

const MOCK_LATENCY_MS = 1500;

function createId(): string {
  return "DOC-" + Math.random().toString(36).slice(2, 10).toUpperCase();
}

/**
 * 파일 하나를 파이프라인으로 업로드합니다. (mock)
 */
export function uploadFile(
  file: File,
  { onProgress, signal }: UploadHandlers = {}
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }

    // 실제 연동 시에는 file 을 FormData 로 감싸 전송합니다. mock 에서는
    // 파일 크기에 비례해 진행 속도가 달라지도록만 사용합니다.
    const durationMs = Math.min(
      4000,
      MOCK_LATENCY_MS + Math.round(file.size / (1024 * 1024)) * 150
    );
    const startedAt = Date.now();
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const elapsed = Date.now() - startedAt;
      const percent = Math.min(100, Math.round((elapsed / durationMs) * 100));
      onProgress?.(percent);

      if (percent >= 100) {
        resolve({ id: createId(), acceptedAt: new Date().toISOString() });
        return;
      }
      timer = setTimeout(tick, 120);
    };

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });

    tick();
  });
}
