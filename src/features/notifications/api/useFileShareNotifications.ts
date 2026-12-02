import { useCallback, useMemo } from "react";
import {
  useMarkNotificationRead,
  useNotificationCounters,
  useNotifications,
} from "./useNotifications";

const FILE_SHARE_TYPES = new Set<string>([
  "my_file_shared",
  "my_files_bulk_shared",
  "my_file_folder_shared",
]);

/**
 * Считает непрочитанные уведомления о расшаренных файлах и папках.
 *
 * Список уведомлений запрашивается только при `counters.unread > 0`,
 * чтобы не создавать лишних запросов, когда новых уведомлений нет.
 */
export const useFileShareNotifications = () => {
  const { counters } = useNotificationCounters();
  const { notifications } = useNotifications(counters.unread > 0);
  const { mutate: markOneRead } = useMarkNotificationRead();

  const unreadIds = useMemo(
    () =>
      notifications
        .filter(
          (n) => !n.is_read && !n.read_at && FILE_SHARE_TYPES.has(n.type),
        )
        .map((n) => n.id),
    [notifications],
  );

  const markAsRead = useCallback(() => {
    unreadIds.forEach((id) => markOneRead({ id }));
  }, [unreadIds, markOneRead]);

  return {
    unreadCount: unreadIds.length,
    markAsRead,
  };
};
