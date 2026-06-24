import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { visualizer } from "rollup-plugin-visualizer";

// Strip modulepreload for heavy vendor chunks (>500 kB uncompressed) so
// they don't block first-screen bandwidth. They load on-demand anyway.
function stripHeavyPreloads(): Plugin {
  const HEAVY = [/vendor-drei/, /vendor-echarts/, /vendor-postprocessing/];
  return {
    name: "strip-heavy-preloads",
    transformIndexHtml(html) {
      return html.replace(/<link rel="modulepreload".+?>\s*/g, (tag) => {
        if (HEAVY.some((re) => re.test(tag))) return "";
        return tag;
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  base: "/g4d-rr-dashboard/",
  plugins: [
    react(),
    visualizer({
      open: false,
      gzipSize: true,
      brotliSize: true,
      filename: "dist/stats.html",
    }),
    stripHeavyPreloads(),
  ],
  resolve: {
    alias: {
      "@": resolve("src"),
      // In production, replace leva with a lightweight stub that returns schema defaults.
      // Eliminates ~200 kB from the production bundle.
      ...(mode === "production" ? { leva: resolve("src/stubs/leva-stub.ts") } : {}),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Split vendor chunks for better caching and parallel loading.
        // NOTE: Rolldown may merge chunks that have only one consumer;
        // three.js modules end up in vendor-drei for this reason.
        manualChunks(id: string) {
          // Shared: react (catch before @react-three to avoid false match)
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/react-router/") ||
            id.includes("node_modules/scheduler/") ||
            id.includes("node_modules/use-sync-external-store/")
          ) {
            return "vendor-react";
          }
          // three.js & three-stdlib
          if (id.includes("node_modules/three/") || id.includes("node_modules/three-stdlib/")) {
            return "vendor-three";
          }
          // @react-three/drei
          if (id.includes("node_modules/@react-three/drei/")) {
            return "vendor-drei";
          }
          // @react-three/fiber
          if (id.includes("node_modules/@react-three/fiber/")) {
            return "vendor-fiber";
          }
          // @react-three/postprocessing
          if (id.includes("node_modules/@react-three/postprocessing/")) {
            return "vendor-postprocessing";
          }
          // echarts
          if (id.includes("node_modules/echarts/") || id.includes("node_modules/zrender/")) {
            return "vendor-echarts";
          }
          // gsap
          if (id.includes("node_modules/gsap/")) {
            return "vendor-gsap";
          }
          // zustand
          if (id.includes("node_modules/zustand/")) {
            return "vendor-zustand";
          }
        },
      },
    },
    // Drop console/debugger in production
    minify: true,
  },
}));
