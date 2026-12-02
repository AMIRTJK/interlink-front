import { useEffect, useRef, useSyncExternalStore } from "react";
import {
  dismissToast,
  getSessionStatus,
  listenSessionSignals,
  queryClient,
  subscribeSession,
  tokenControl,
  type TSessionStatus,
} from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { checkSession } from "../api/sessionLockApi";

/**
 * Жизненный цикл сеанса: проверка на старте, сигналы других вкладок, очистка
 * загруженных данных при блокировке. WebSocket здесь не трогаем: его
 * подписчики размонтируются вместе с приложением и закрывают соединение сами,
 * а после разблокировки подключаются заново.
 */
export const useSessionLifecycle = (): TSessionStatus => {
  const status = useSyncExternalStore(subscribeSession, getSessionStatus);
  const wasLockedRef = useRef(false);

  useEffect(() => {
    if (tokenControl.get()) void checkSession();
    return listenSessionSignals(() => void checkSession());
  }, []);

  useEffect(() => {
    if (status === "locked") {
      wasLockedRef.current = true;
      dismissToast();
      // auth/me оставляем: из него экран блокировки берёт имя и фото.
      queryClient.removeQueries({
        predicate: ({ queryKey }) => queryKey[0] !== ApiRoutes.AUTH_ME,
      });
      queryClient.getMutationCache().clear();
      return;
    }
    if (status !== "unlocked" || !wasLockedRef.current) return;
    wasLockedRef.current = false;
    void queryClient.invalidateQueries({ queryKey: [ApiRoutes.AUTH_ME] });
  }, [status]);

  return status;
};
