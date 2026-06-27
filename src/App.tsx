import FileUploader from "./components/FileUploader";

export default function App() {
  return (
    <div className="page">
      <header className="topbar">
        <div className="topbar__brand">
          <span className="logo" aria-hidden>
            ◆
          </span>
          <div>
            <strong>사내 지식관리</strong>
            <span className="topbar__sub">Knowledge Pipeline</span>
          </div>
        </div>
        <nav className="topbar__nav">
          <span className="topbar__step topbar__step--active">1. 업로드</span>
          <span className="topbar__step">2. 파싱</span>
          <span className="topbar__step">3. 색인</span>
          <span className="topbar__step">4. 검색</span>
        </nav>
      </header>

      <main className="container">
        <div className="intro">
          <h1>문서 업로드</h1>
          <p>
            업로드한 파일은 지식 파이프라인으로 전달되어 파싱 · 임베딩 · 색인
            과정을 거쳐 사내 검색에 반영됩니다.
          </p>
        </div>

        <FileUploader />
      </main>

      <footer className="footer">
        © {new Date().getFullYear()} 사내 지식관리 시스템 · 파일 업로드 모듈
      </footer>
    </div>
  );
}
