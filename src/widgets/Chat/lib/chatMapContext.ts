/** id текущего пользователя в UI-типах: свои сообщения отличаются от чужих по нему. */
export const ME = "me";

/** Тексты, которых нет в ответе бэкенда, приходят из словаря выбранного языка. */
export interface IChatLabels {
  deleted: string;
  deletedForMe: string;
  attachment: string;
  voiceMessage: string;
  you: string;
}

export interface IMapContext {
  currentUserId: number | null;
  /** Загруженные приватные файлы: исходный путь → object-URL (см. useAuthorizedMedia). */
  media: Record<string, string>;
  labels: IChatLabels;
}
