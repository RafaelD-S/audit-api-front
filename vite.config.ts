import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const apiOrigin = "https://audit-api-2.onrender.com";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: apiOrigin,
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
