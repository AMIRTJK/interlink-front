import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { toast } from "@shared/lib/toast";
import { AppRoutes, getEnvVar } from "@shared/config";
import { tokenControl, queryClient } from "@shared/lib";
import {
  dispatchSession,
  getSessionRevision,
  isRequestAllowed,
  isSessionLocked,
  isSessionLockedResponse,
  readServerLock,
  type IAllowedRequest,
} from "@shared/lib/sessionLock";
import { ApiRoutes } from "./api-routes";

export const _axios = axios.create({
  baseURL: getEnvVar("VITE_API_URL"),
});

export interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig<unknown> {
  suppressErrorToast?: boolean;
  skipAuth?: boolean;
  /** Ревизия сеанса в момент отправки: отличает опоздавшие ответы. */
  sessionRevision?: number;
}

const ME_REQUEST: IAllowedRequest = { method: "get", url: ApiRoutes.AUTH_ME };

/** Что сервер разрешает заблокированному сеансу. */
const ALLOWED_WHILE_LOCKED: readonly IAllowedRequest[] = [
  ME_REQUEST,
  { method: "post", url: ApiRoutes.AUTH_LOCK },
  { method: "post", url: ApiRoutes.AUTH_UNLOCK },
  { method: "post", url: ApiRoutes.LOGOUT },
];

_axios.interceptors.request.use((config: CustomAxiosRequestConfig) => {
  const token = tokenControl.get();

  if (!config.skipAuth) {
    if (!token) {
      tokenControl.clearSession();
      queryClient.clear();
      if (window.location.pathname !== AppRoutes.LOGIN) {
        window.location.replace(AppRoutes.LOGIN);
      }
      return Promise.reject(new axios.Cancel("Token expired"));
    }
    // Остальное сервер всё равно отклонит с 423 — не отправляем впустую.
    if (
      isSessionLocked() &&
      !isRequestAllowed(config.method, config.url, ALLOWED_WHILE_LOCKED)
    ) {
      return Promise.reject(new axios.Cancel("Session locked"));
    }
    config.headers.set("Authorization", `Bearer ${token}`);
    config.sessionRevision = getSessionRevision();
  }

  return config;
});

_axios.interceptors.response.use(
  (response) => {
    const { method, url, sessionRevision } =
      response.config as CustomAxiosRequestConfig;
    if (
      sessionRevision !== undefined &&
      isRequestAllowed(method, url, [ME_REQUEST])
    ) {
      const isLocked = readServerLock(response.data);
      if (isLocked !== undefined) {
        dispatchSession({
          type: "serverState",
          isLocked,
          sentRevision: sessionRevision,
        });
      }
    }
    return response;
  },
  async (error: AxiosError<unknown>) => {
    const { status } = error.response || {};
    const originalRequest = error.config as CustomAxiosRequestConfig;

    if (
      originalRequest?.sessionRevision !== undefined &&
      isSessionLockedResponse(status, error.response?.data)
    ) {
      dispatchSession({
        type: "rejected",
        sentRevision: originalRequest.sessionRevision,
      });
    }

    if (
      status === 401 &&
      !originalRequest?.skipAuth &&
      !originalRequest?.url?.includes(ApiRoutes.LOGOUT)
    ) {
      if (!originalRequest?.suppressErrorToast) {
        toast.error("Пользователь не авторизован");
      }
      tokenControl.clearSession();
      queryClient.clear();
      if (window.location.pathname !== AppRoutes.LOGIN) {
        window.location.replace(AppRoutes.LOGIN);
      }
    }

    return Promise.reject(error);
  }
);
