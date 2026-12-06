import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: { "/api": { target: "http://127.0.0.1:8000", changeOrigin: false } },
  },
  test: {
    env: { VITE_DATA_MODE: "demo" },
    environment: "jsdom",
    setupFiles: "./src/test-setup.js",
    restoreMocks: true,
  },
});
