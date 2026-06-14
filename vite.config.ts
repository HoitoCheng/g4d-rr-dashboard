import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

// https://vite.dev/config/
export default defineConfig({
  base: "/g4d-rr-dashboard/",
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve("src"),
    },
  },
});
