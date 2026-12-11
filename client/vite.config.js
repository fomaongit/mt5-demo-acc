import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite config. The "/api" proxy lets the browser call the backend on :5000
// without CORS issues during development.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
