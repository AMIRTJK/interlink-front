import { useSyncExternalStore } from "react";
import { onlineManager } from "@tanstack/react-query";
import { WifiOff } from "lucide-react";

const subscribeOnline = (onStoreChange: () => void) =>
  onlineManager.subscribe(onStoreChange);

const getOnlineSnapshot = () => onlineManager.isOnline();

/**
 * Показывает предупреждение, когда браузер теряет сеть.
 * Подписан на `onlineManager` TanStack Query — при возврате сети активные
 * запросы автоматически обновятся (`refetchOnReconnect`).
 */
export const OfflineBanner = () => {
  const isOnline = useSyncExternalStore(
    subscribeOnline,
    getOnlineSnapshot,
    () => true,
  );

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[1200] flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-xs font-medium shadow-lg bg-amber-50 text-amber-900 border border-amber-300 dark:bg-th-raised dark:text-amber-200 dark:border-amber-500/40"
    >
      <WifiOff size={15} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
      <span>
        Нет подключения к интернету. Данные обновятся автоматически после восстановления сети.
      </span>
    </div>
  );
};
