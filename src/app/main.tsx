import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@shared/lib";
import { applyGlassClass, readGlassEnabled } from "@shared/config";
import { App } from "./App";
import { AntdThemeProvider } from "./providers";
import dayjs from "dayjs";
import "dayjs/locale/ru";
import "./styles/global.css";
import { ErrorBoundary } from "@shared/ui";
dayjs.locale("ru");

// Восстанавливаем сохранённый выбор до первого кадра: иначе интерфейс успел бы
// моргнуть обычным оформлением перед тем, как хук в хедере вернёт «стекло».
applyGlassClass(readGlassEnabled());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AntdThemeProvider>
          <App />
        </AntdThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>
);
