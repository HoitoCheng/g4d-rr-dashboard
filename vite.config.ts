import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { visualizer } from "rollup-plugin-visualizer";

// Strip modulepreload for heavy vendor chunks (>500 kB uncompressed) so
// they don't block first-screen bandwidth. They load on-demand anyway.
function stripHeavyPreloads(): Plugin {
  const HEAVY = [/vendor-echarts/];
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
export default defineConfig(() => ({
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
      "@": "/src",
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Split vendor chunks for better caching and parallel loading.
        manualChunks(id: string) {
          // Shared: react
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/react-router/") ||
            id.includes("node_modules/scheduler/") ||
            id.includes("node_modules/use-sync-external-store/")
          ) {
            return "vendor-react";
          }
          // zrender is ECharts' renderer engine; split it out to keep chunks below warning limits.
          if (id.includes("node_modules/zrender/")) {
            return "vendor-zrender";
          }
          // echarts
          if (id.includes("node_modules/echarts/")) {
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
    // ECharts is lazy-loaded behind chart/weather views; 600 kB keeps real regressions visible
    // without flagging the known visualization vendor chunk on every build.
    chunkSizeWarningLimit: 600,
  },
}));
