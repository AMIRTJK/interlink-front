// Контракты топиков беседы (/api/v1/chat/**/topics).

/** `null` — раздел «Общий»: на сервере у него нет своего id. */
export type TTopicId = number | null;

export type TTopicStatus = "open" | "closed";

export interface ITopic {
  id: TTopicId;
  title: string;
  status: TTopicStatus;
  /** Раздел «Общий»: не переименовывается, не закрывается и не удаляется. */
  is_default: boolean;
}

export interface ICreateTopicPayload {
  conversationId: number;
  title: string;
}

/** Бэкенд принимает поля по отдельности, поэтому за вызов меняем одно из них. */
export type TUpdateTopicPayload = {
  conversationId: number;
  topicId: number;
} & ({ title: string; status?: never } | { status: TTopicStatus; title?: never });

export interface IDeleteTopicPayload {
  conversationId: number;
  topicId: number;
}

export interface IMoveMessagePayload {
  conversationId: number;
  messageId: number;
  fromTopicId: TTopicId;
  topicId: TTopicId;
}

export const TOPIC_CLOSED_TEXT =
  "Топик закрыт: писать в него нельзя. Откройте топик, чтобы продолжить.";
export const DEFAULT_TOPIC_TITLE = "Общий";
export const TOPIC_TITLE_MAX_LENGTH = 40;
export const TOPICS_PER_PAGE = 30;

export const DEFAULT_TOPIC: ITopic = {
  id: null,
  title: DEFAULT_TOPIC_TITLE,
  status: "open",
  is_default: true,
};
