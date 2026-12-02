import type { TTopicId } from "../../../api/topics";

// Тексты панели топиков. Пока они только по-русски, поэтому живут отдельно от общего словаря чата (translations.ts).

export const TOPIC_TEXTS = {
  barLabel: "Топики беседы",
  create: "Новый топик",
  createPlaceholder: "Название топика",
  save: "Сохранить",
  cancel: "Отмена",
  rename: "Переименовать топик",
  remove: "Удалить топик",
  removeConfirm: (title: string) => `Удалить топик «${title}»?`,
  removeHint: "Сообщения не удалятся — они вернутся в «Общий».",
  removeAction: "Удалить",
  close: "Закрыть топик",
  reopen: "Открыть топик",
  closedTab: "Топик закрыт",
  replyClosed: "Топик закрыт: отвечать в нём нельзя",
  loadError: "Не удалось загрузить топики",
  retry: "Повторить",
  move: "В топик…",
  moveTitle: "Перенести в топик",
  moveHint: "Ответы в ветке перейдут вместе с сообщением.",
  moveCurrent: "Сообщение уже здесь",
  moveClosed: "Топик закрыт — перенести нельзя",
  emptyTitle: (title: string) => `В топике «${title}» пока нет сообщений`,
  emptyHint: "Напишите первое — оно будет видно только в этом топике.",
} as const;

export type TTopicEditMode =
  | { kind: "idle" }
  | { kind: "create" }
  | { kind: "rename"; topicId: TTopicId }
  | { kind: "remove"; topicId: TTopicId };

export const IDLE_MODE: TTopicEditMode = { kind: "idle" };
