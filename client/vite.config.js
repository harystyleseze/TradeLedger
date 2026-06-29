import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/merchants": "http://localhost:3001",
      "/advances": "http://localhost:3001",
      "/admin": "http://localhost:3001",
      "/buyers": "http://localhost:3001",
      "/simulate": "http://localhost:3001",
      "/webhooks": "http://localhost:3001",
      "/health": "http://localhost:3001",
    },
  },
});
