import type { IChatMessage, Message } from "../model";
import type { IMapContext } from "./chatMapContext";
import {
  getAttachmentPreviewSource,
  getUserAvatarSource,
} from "./chatAvatarSources";
import { mapMessage } from "./chatMappers";

// Кэш приведённых сообщений. Контекст маппинга меняется, когда догружается любой
// аватар или превью, а лента — с каждым новым сообщением. Без кэша в обоих
// случаях все сообщения получали новые объекты, и перерисовывалась вся лента.

interface ICachedMessage {
  labels: IMapContext["labels"];
  currentUserId: IMapContext["currentUserId"];
  mediaKey: string;
  message: Message;
}

const cache = new WeakMap<IChatMessage, ICachedMessage>();

/** Загруженные файлы, от которых зависит вид именно этого сообщения. */
const getMediaKey = (raw: IChatMessage, { media }: IMapContext) =>
  [
    getUserAvatarSource(raw.sender),
    ...(raw.attachments ?? []).map(getAttachmentPreviewSource),
  ]
    .map((source) =>
      source ? (media[source] ?? media[`/${source}`] ?? "") : "",
    )
    .join("|");

export const mapMessageCached = (
  raw: IChatMessage,
  context: IMapContext,
): Message => {
  const mediaKey = getMediaKey(raw, context);
  const cached = cache.get(raw);
  if (
    cached &&
    cached.mediaKey === mediaKey &&
    cached.labels === context.labels &&
    cached.currentUserId === context.currentUserId
  ) {
    return cached.message;
  }

  const message = mapMessage(raw, context);
  cache.set(raw, {
    labels: context.labels,
    currentUserId: context.currentUserId,
    mediaKey,
    message,
  });
  return message;
};
