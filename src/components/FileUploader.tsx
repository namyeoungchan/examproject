import { useCallback, useMemo, useRef, useState } from "react";
import type { DragEvent, ChangeEvent } from "react";
import type { UploadItem } from "../types";
import { uploadFile } from "../api/upload";
import { formatBytes, fileExtension } from "../utils/format";

const MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50MB
const ACCEPTED_HINT = "PDF, DOCX, PPTX, XLSX, TXT, MD, 이미지 등";

function makeKey(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

export default function FileUploader() {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const next: UploadItem[] = Array.from(fileList).map((file) => {
      const tooLarge = file.size > MAX_SIZE_BYTES;
      return {
        key: makeKey(file),
        file,
        status: tooLarge ? "error" : "ready",
        progress: 0,
        error: tooLarge
          ? `파일이 너무 큽니다 (최대 ${formatBytes(MAX_SIZE_BYTES)})`
          : undefined,
      };
    });
    setItems((prev) => [...prev, ...next]);
  }, []);

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    addFiles(e.target.files);
    e.target.value = ""; // 같은 파일 재선택 허용
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const updateItem = useCallback(
    (key: string, patch: Partial<UploadItem>) => {
      setItems((prev) =>
        prev.map((it) => (it.key === key ? { ...it, ...patch } : it))
      );
    },
    []
  );

  const startUpload = useCallback(
    async (item: UploadItem) => {
      const controller = new AbortController();
      updateItem(item.key, {
        status: "uploading",
        progress: 0,
        error: undefined,
        controller,
      });
      try {
        const result = await uploadFile(item.file, {
          signal: controller.signal,
          onProgress: (percent) => updateItem(item.key, { progress: percent }),
        });
        updateItem(item.key, {
          status: "done",
          progress: 100,
          documentId: result.id,
          controller: undefined,
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          updateItem(item.key, {
            status: "canceled",
            controller: undefined,
          });
        } else {
          updateItem(item.key, {
            status: "error",
            error: err instanceof Error ? err.message : "업로드 실패",
            controller: undefined,
          });
        }
      }
    },
    [updateItem]
  );

  const uploadAll = useCallback(() => {
    items
      .filter((it) => it.status === "ready" || it.status === "canceled")
      .forEach(startUpload);
  }, [items, startUpload]);

  const cancel = (item: UploadItem) => item.controller?.abort();

  const remove = (key: string) =>
    setItems((prev) => prev.filter((it) => it.key !== key));

  const clearFinished = () =>
    setItems((prev) => prev.filter((it) => it.status !== "done"));

  const stats = useMemo(() => {
    const pending = items.filter(
      (it) => it.status === "ready" || it.status === "canceled"
    ).length;
    const uploading = items.filter((it) => it.status === "uploading").length;
    const done = items.filter((it) => it.status === "done").length;
    return { pending, uploading, done, total: items.length };
  }, [items]);

  return (
    <section className="uploader">
      <div
        className={`dropzone${isDragging ? " dropzone--active" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          onChange={onInputChange}
        />
        <div className="dropzone__icon" aria-hidden>
          ⬆
        </div>
        <p className="dropzone__title">
          파일을 끌어다 놓거나 <span>클릭하여 선택</span>하세요
        </p>
        <p className="dropzone__hint">
          {ACCEPTED_HINT} · 파일당 최대 {formatBytes(MAX_SIZE_BYTES)}
        </p>
      </div>

      {items.length > 0 && (
        <>
          <div className="toolbar">
            <div className="toolbar__stats">
              <span>전체 {stats.total}</span>
              <span className="dot" />
              <span>대기 {stats.pending}</span>
              <span className="dot" />
              <span>완료 {stats.done}</span>
            </div>
            <div className="toolbar__actions">
              <button
                className="btn btn--ghost"
                onClick={clearFinished}
                disabled={stats.done === 0}
              >
                완료 항목 비우기
              </button>
              <button
                className="btn btn--primary"
                onClick={uploadAll}
                disabled={stats.pending === 0 || stats.uploading > 0}
              >
                파이프라인으로 업로드 ({stats.pending})
              </button>
            </div>
          </div>

          <ul className="filelist">
            {items.map((it) => (
              <li key={it.key} className={`fileitem fileitem--${it.status}`}>
                <div className="fileitem__ext" aria-hidden>
                  {fileExtension(it.file.name) || "FILE"}
                </div>
                <div className="fileitem__main">
                  <div className="fileitem__top">
                    <span className="fileitem__name" title={it.file.name}>
                      {it.file.name}
                    </span>
                    <span className="fileitem__size">
                      {formatBytes(it.file.size)}
                    </span>
                  </div>

                  {it.status === "uploading" && (
                    <div className="progress">
                      <div
                        className="progress__bar"
                        style={{ width: `${it.progress}%` }}
                      />
                    </div>
                  )}

                  <div className="fileitem__meta">
                    {it.status === "ready" && <span className="badge">대기 중</span>}
                    {it.status === "uploading" && (
                      <span className="badge badge--info">
                        업로드 중 {it.progress}%
                      </span>
                    )}
                    {it.status === "done" && (
                      <span className="badge badge--ok">
                        접수됨 · {it.documentId}
                      </span>
                    )}
                    {it.status === "canceled" && (
                      <span className="badge badge--warn">취소됨</span>
                    )}
                    {it.status === "error" && (
                      <span className="badge badge--err">{it.error}</span>
                    )}
                  </div>
                </div>

                <div className="fileitem__actions">
                  {it.status === "uploading" ? (
                    <button className="iconbtn" onClick={() => cancel(it)}>
                      취소
                    </button>
                  ) : it.status === "ready" || it.status === "canceled" ? (
                    <button
                      className="iconbtn iconbtn--accent"
                      onClick={() => startUpload(it)}
                    >
                      업로드
                    </button>
                  ) : null}
                  <button
                    className="iconbtn"
                    onClick={() => remove(it.key)}
                    disabled={it.status === "uploading"}
                    aria-label="목록에서 제거"
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
