import { lazy } from "react";

// Детализация нужна только после клика по показателю — грузим её по требованию.
export const AnalyticsDetailsModal = lazy(() =>
  import("./ui/AnalyticsDetailsModal").then((m) => ({
    default: m.AnalyticsDetailsModal,
  })),
);
