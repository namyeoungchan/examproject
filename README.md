# 사내 지식관리 시스템 · 파일 업로드 화면

지식 파이프라인(파싱 → 임베딩 → 색인 → 검색)으로 문서를 투입하는 **React 파일 업로드 UI**입니다.
Vite + React + TypeScript 로 작성되었고, GitHub Actions 를 통해 GitHub Pages 로 배포됩니다.

## 주요 기능

- 드래그 앤 드롭 / 클릭 다중 파일 선택
- 파일별 진행률 · 상태(대기/업로드중/완료/취소/오류) 표시
- 파일 크기 제한(50MB) 검증
- 업로드 취소 및 목록 관리
- 업로드 API 레이어 분리 (`src/api/upload.ts`) — 현재는 **mock** 구현

## 개발

```bash
npm install
npm run dev      # http://localhost:5173/examproject/
npm run build    # 타입체크 + 프로덕션 빌드 → dist/
npm run preview  # 빌드 결과 미리보기
```

## 배포 (GitHub Pages + Actions)

`main` 브랜치에 push 하면 `.github/workflows/deploy.yml` 워크플로우가 자동 빌드·배포합니다.

최초 1회 설정:

1. GitHub 저장소 → **Settings → Pages → Build and deployment → Source** 를
   **GitHub Actions** 로 변경합니다.
2. `main` 브랜치에 push 하면 배포가 시작됩니다.
3. 배포 URL: `https://namyeoungchan.github.io/examproject/`

> 저장소 이름이 바뀌면 `vite.config.ts` 의 `base` 값도 함께 변경하세요.

## 실제 파이프라인 연동

현재 업로드는 `src/api/upload.ts` 의 mock 구현으로, 실제 전송 없이 진행률만 시뮬레이션합니다.
백엔드 수신 엔드포인트가 준비되면 `uploadFile` 내부를 실제 `fetch`/`XMLHttpRequest`
호출로 교체하세요. 엔드포인트 URL 은 `.env` 의 `VITE_UPLOAD_ENDPOINT` 로 주입할 수 있습니다.

## 구조

```
src/
  api/upload.ts          업로드 API 레이어 (mock)
  components/FileUploader.tsx   업로드 화면 핵심 컴포넌트
  utils/format.ts        파일 크기/확장자 포맷
  types.ts               업로드 상태 타입
  App.tsx                레이아웃
```
