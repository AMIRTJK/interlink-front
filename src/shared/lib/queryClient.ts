import { QueryClient } from "@tanstack/react-query";
import axios from "axios";

const MAX_NETWORK_RETRIES = 2;
const TRANSIENT_STATUSES = new Set([502, 503, 504]);

const shouldRetryQuery = (failureCount: number, error: unknown): boolean => {
  if (failureCount >= MAX_NETWORK_RETRIES) return false;
  if (axios.isCancel(error)) return false;

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    // Повторяем только обрыв сети / таймаут (нет ответа) и временные 502/503/504;
    // 4xx (включая 401/403/423) и 500 не ретраим.
    if (!status) return true;
    return TRANSIENT_STATUSES.has(status);
  }

  return false;
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetryQuery,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
  },
});
