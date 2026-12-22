import { defineConfig } from "vite";
import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { cspPlugin } from "./vite/cspPlugin.ts";

import path from "path";

// Vite открывает браузер из переменной BROWSER. Без неё ссылку перехватывает
// встроенный браузер редактора, поэтому по умолчанию явно просим Chrome;
// своё значение (например, BROWSER=none) по-прежнему имеет приоритет.
process.env.BROWSER ??= process.platform === "darwin" ? "google chrome" : "chrome";

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    cspPlugin(),
    tailwindcss(),
  ],

  server: {
    open: true,
  },

  resolve: {
    alias: {
      "@app": path.resolve(import.meta.dirname, "src/app"),
      "@pages": path.resolve(import.meta.dirname, "src/pages"),
      "@widgets": path.resolve(import.meta.dirname, "src/widgets"),
      "@features": path.resolve(import.meta.dirname, "src/features"),
      "@entities": path.resolve(import.meta.dirname, "src/entities"),
      "@shared": path.resolve(import.meta.dirname, "src/shared"),
    },
  },

  build: {
    target: "esnext",
    // Минимум Tailwind 4. Без явного списка минификатор CSS выбрасывает
    // -webkit-backdrop-filter, и «стекло» пропадает в Safari до 18-й версии.
    cssTarget: ["chrome111", "safari16.4", "firefox128"],
    rolldownOptions: {
      output: {
        // Общего vendor нет намеренно: он загружал бы mammoth, графики и
        // вебсокеты вместе со страницей входа. Группами собран только стартовый
        // код; остальное Rolldown делит по экранам сам — склейка мелких чанков
        // проверена и отклонена: страница входа вырастала с 60 до 225–656 КБ.
        codeSplitting: {
          groups: [
            {
              name: "react-vendor",
              test: /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|@tanstack)[\\/]/,
              priority: 40,
            },
            {
              name: "motion-vendor",
              test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/,
              priority: 30,
            },
            {
              name: "start-vendor",
              test: /node_modules[\\/]/,
              tags: ["$initial"],
              priority: 20,
            },
            { name: "start", tags: ["$initial"], priority: 10 },
          ],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
});
