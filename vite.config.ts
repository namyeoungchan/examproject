import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages 프로젝트 페이지로 배포되므로 base 경로를 저장소명으로 설정합니다.
// 사용자/조직 페이지(<user>.github.io)로 옮길 경우 base 를 "/" 로 변경하세요.
export default defineConfig({
  base: "/examproject/",
  plugins: [react()],
});
