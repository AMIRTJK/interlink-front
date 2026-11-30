export const UNREAD_LABEL = "Не прочитано";

// Акцентная полоса слева — как у ответных и пересланных писем, но цветом темы.
export const UNREAD_BORDER_CLASS = "border-l-4! border-l-th-accent-500!";

const SUBJECT_TONE = {
  unread: "font-bold text-gray-900 dark:text-white",
  read: "font-medium text-gray-600 dark:text-slate-300",
} as const;

interface IReadState {
  is_unread?: unknown;
}

// Тот же признак считают счётчики вкладок и сайдбара (useUnreadCounts).
export const isLetterUnread = (data: IReadState | null | undefined) => data?.is_unread === true;

// Тему приглушаем только там, где бэкенд прислал признак прочтения: без него
// письмо нельзя считать прочитанным, и оформление остаётся прежним.
export const getSubjectTone = (data: IReadState | null | undefined, fallback: string) => {
  if (typeof data?.is_unread !== "boolean") return fallback;
  return data.is_unread ? SUBJECT_TONE.unread : SUBJECT_TONE.read;
};
