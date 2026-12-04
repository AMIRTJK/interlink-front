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

const CALENDAR_TYPES = new Set<string>([
  "event_invited",
  "event_updated",
  "event_status_changed",
  "event_reminder",
]);

const PERSONAL_TASK_TYPES = new Set<string>([
  "personal_task_created",
  "personal_task_status_changed",
  "personal_task_overdue",
]);

/**
 * Считает непрочитанные уведомления для вкладок личного кабинета
 * («Мои заметки», «Календарь» и «Файлы»).
 *
 * Список уведомлений запрашивается только при `counters.unread > 0`,
 * чтобы не создавать лишних запросов, когда новых уведомлений нет.
 */
export const useFileShareNotifications = () => {
  const { counters } = useNotificationCounters();
  const { notifications } = useNotifications(counters.unread > 0);
  const { mutate: markOneRead } = useMarkNotificationRead();

  const unreadFileIds = useMemo(
    () =>
      notifications
        .filter(
          (n) => !n.is_read && !n.read_at && FILE_SHARE_TYPES.has(n.type),
        )
        .map((n) => n.id),
    [notifications],
  );

  const unreadCalendarIds = useMemo(
    () =>
      notifications
        .filter(
          (n) => !n.is_read && !n.read_at && CALENDAR_TYPES.has(n.type),
        )
        .map((n) => n.id),
    [notifications],
  );

  const unreadTaskIds = useMemo(
    () =>
      notifications
        .filter(
          (n) => !n.is_read && !n.read_at && PERSONAL_TASK_TYPES.has(n.type),
        )
        .map((n) => n.id),
    [notifications],
  );

  const markAsRead = useCallback(() => {
    unreadFileIds.forEach((id) => markOneRead({ id }));
  }, [unreadFileIds, markOneRead]);

  const markCalendarAsRead = useCallback(() => {
    unreadCalendarIds.forEach((id) => markOneRead({ id }));
  }, [unreadCalendarIds, markOneRead]);

  const markTasksAsRead = useCallback(() => {
    unreadTaskIds.forEach((id) => markOneRead({ id }));
  }, [unreadTaskIds, markOneRead]);

  return {
    unreadCount: unreadFileIds.length,
    markAsRead,
    unreadCalendarCount: unreadCalendarIds.length,
    markCalendarAsRead,
    unreadTasksCount: unreadTaskIds.length,
    markTasksAsRead,
  };
};
