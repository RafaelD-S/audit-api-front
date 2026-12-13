import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const apiOrigin = "https://audit-api-2.onrender.com";
const apiBaseUrl = `${apiOrigin}/api/audit/natural-text/`;

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    "import.meta.env.VITE_AUDIT_API_BASE_URL": JSON.stringify(apiBaseUrl),
  },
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
