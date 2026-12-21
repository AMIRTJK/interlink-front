import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import { cspPlugin } from "./vite/cspPlugin";

import path from "path";

// Vite открывает браузер из переменной BROWSER. Без неё ссылку перехватывает
// встроенный браузер редактора, поэтому по умолчанию явно просим Chrome;
// своё значение (например, BROWSER=none) по-прежнему имеет приоритет.
process.env.BROWSER ??= process.platform === "darwin" ? "google chrome" : "chrome";

export default defineConfig({
  plugins: [
    react(),
    cspPlugin(),
    tailwindcss(),
  ],

  server: {
    open: true,
  },

  resolve: {
    alias: {
      "@app": path.resolve(__dirname, "src/app"),
      "@pages": path.resolve(__dirname, "src/pages"),
      "@widgets": path.resolve(__dirname, "src/widgets"),
      "@features": path.resolve(__dirname, "src/features"),
      "@entities": path.resolve(__dirname, "src/entities"),
      "@shared": path.resolve(__dirname, "src/shared"),
    },
  },

  build: {
    minify: "esbuild", // Переходим на esbuild для скорости
    target: "esnext",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("antd") || id.includes("@ant-design")) return "antd-vendor";
            if (id.includes("react-pdf") || id.includes("pdfjs-dist")) return "pdf-vendor";
            if (id.includes("recharts")) return "charts-vendor";
            if (id.includes("framer-motion")) return "motion-vendor";
            return "vendor"; // Все остальное в один вендор-чанк
          }
        },
      },
    },
    chunkSizeWarningLimit: 2000,
  },
});
