import type { ITopic, TTopicId, TTopicStatus } from "./model";

// Разбор ответов топиков. Форма ответа в контракте описана не полностью, поэтому
// читаем и голый список, и страницу Laravel (в data, в meta или курсором).

type TRecord = Record<string, unknown>;

const asRecord = (value: unknown): TRecord | null =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as TRecord)
    : null;

/** id топика из ответа или события; `undefined` — поля не было, топик неизвестен. */
export const parseTopicId = (value: unknown): TTopicId | undefined => {
  if (value === null) return null;
  if (value === undefined || value === "") return undefined;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : undefined;
};

/** Топик нового сообщения; `undefined` — событие его не сообщило. */
export const parseEventTopicId = (event?: {
  message?: { topic_id?: number | null };
  topic_id?: number | null;
}): TTopicId | undefined =>
  parseTopicId(
    event?.message?.topic_id === undefined ? event?.topic_id : event.message.topic_id,
  );

export const normalizeTopic = (
  raw: unknown,
  fallbackStatus: TTopicStatus = "open",
): ITopic | null => {
  const outer = asRecord(raw);
  const source = asRecord(outer?.topic) ?? outer;
  const id = parseTopicId(source?.id);
  if (!source || !id) return null;
  return {
    id,
    title: typeof source.title === "string" ? source.title : `#${id}`,
    status:
      source.status === "open" || source.status === "closed" ? source.status : fallbackStatus,
    is_default: false,
  };
};

/** Как запросить следующую страницу: номером, курсором или никак. */
export type TNextPage = { page: number } | { cursor: string } | null;

export interface ITopicsPage {
  items: unknown[];
  next: TNextPage;
}

export const parseTopicsPage = (
  payload: unknown,
  requestedPage: number,
  perPage: number,
): ITopicsPage => {
  const root = asRecord(payload);
  const page = asRecord(root?.data) ?? root;
  const list = Array.isArray(payload) ? payload : page?.data;
  const items: unknown[] = Array.isArray(list) ? list : [];

  const meta: TRecord = {
    ...(asRecord(root?.links)?.next !== undefined
      ? { next_page_url: asRecord(root?.links)?.next }
      : {}),
    ...asRecord(root?.meta),
    ...asRecord(page?.meta),
    ...page,
  };

  if (typeof meta.next_cursor === "string" && meta.next_cursor) {
    return { items, next: { cursor: meta.next_cursor } };
  }
  const lastPage = Number(meta.last_page);
  if (meta.last_page !== undefined && Number.isFinite(lastPage)) {
    const current = Number(meta.current_page) || requestedPage;
    return { items, next: current < lastPage ? { page: current + 1 } : null };
  }
  if (meta.next_page_url !== undefined) {
    return { items, next: meta.next_page_url ? { page: requestedPage + 1 } : null };
  }
  // Метаданных нет: полная страница может быть не последней, проверяем следующую.
  return { items, next: items.length >= perPage ? { page: requestedPage + 1 } : null };
};

/** Загружает страница за страницей, пока сервер отдаёт новые топики. */
export const collectTopics = async (
  fetchPage: (params: { page?: number; cursor?: string }) => Promise<unknown>,
  status: TTopicStatus,
  perPage: number,
): Promise<ITopic[]> => {
  const byId = new Map<TTopicId, ITopic>();
  let page = 1;
  let params: { page?: number; cursor?: string } = { page };

  for (;;) {
    const sizeBefore = byId.size;
    const { items, next } = parseTopicsPage(await fetchPage(params), page, perPage);
    items.forEach((item) => {
      const topic = normalizeTopic(item, status);
      if (topic) byId.set(topic.id, topic);
    });
    // Страница без новых топиков — сервер повторяет уже отданное, дальше идти незачем.
    if (!next || byId.size === sizeBefore) return [...byId.values()];
    page = "page" in next ? next.page : page + 1;
    params = next;
  }
};

/** Открытые первыми, закрытые за ними; топик из обоих списков берём один раз. */
export const mergeTopics = (open: ITopic[], closed: ITopic[]): ITopic[] => {
  const byId = new Map<TTopicId, ITopic>();
  [...open, ...closed].forEach((topic) => byId.set(topic.id, topic));
  const topics = [...byId.values()];
  return [
    ...topics.filter((topic) => topic.status === "open"),
    ...topics.filter((topic) => topic.status === "closed"),
  ];
};
