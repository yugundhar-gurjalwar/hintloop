import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // The browser sees one origin in development, as it does in production.
  server: { proxy: { "/api": "http://localhost:4000" } },
});
