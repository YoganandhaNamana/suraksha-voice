import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// The dev server injects CSS as inline <style> tags, which the strict
// Content-Security-Policy in index.html blocks. Drop that tag for `npm run dev`
// only. Production builds (Docker/nginx) keep the strict policy and serve CSS as a file.
const devWithoutCsp = () => ({
  name: "dev-without-csp",
  apply: "serve",
  transformIndexHtml(html) {
    return html.replace(/<meta\s+http-equiv="Content-Security-Policy"[\s\S]*?\/>/, "");
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.API_PROXY_TARGET || "http://127.0.0.1:8000";

  return {
    plugins: [react(), devWithoutCsp()],
    server: {
      host: "0.0.0.0",
      proxy: {
        "/api": { target: apiTarget, changeOrigin: true },
        "/healthz": { target: apiTarget, changeOrigin: true },
      },
    },
  };
});
