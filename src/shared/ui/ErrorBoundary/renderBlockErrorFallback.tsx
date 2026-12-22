import { BlockErrorFallback } from "./BlockErrorFallback";

/** Готовый `fallback` для `ErrorBoundary` с кнопкой «Повторить». */
export const renderBlockErrorFallback = (reset: () => void) => (
  <BlockErrorFallback onRetry={reset} />
);
