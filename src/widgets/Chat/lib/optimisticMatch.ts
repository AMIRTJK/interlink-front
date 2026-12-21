import type { Message } from "../model";
import { ME } from "./chatMapContext";

/**
 * Проверяет, совпадает ли оптимистичное сообщение с реальным сообщением с сервера.
 * Поддерживает текст, файлы, фото и голосовые сообщения.
 */
export const isOptimisticMatch = (opt: Message, server: Message): boolean => {
  // 1. Прямое совпадение по clientUuid
  if (opt.clientUuid && server.clientUuid && opt.clientUuid === server.clientUuid) {
    return true;
  }

  // 2. Чужие сообщения не могут быть нашими оптимистичными
  if (server.senderId !== ME) {
    return false;
  }

  // 3. Дальше идут эвристики по содержимому — они нужны, когда бэкенд не вернул
  //    client_uuid. Сравнивать по ним можно только с сообщениями, появившимися
  //    ПОСЛЕ отправки: у вложений совпадение слишком широкое (любое своё
  //    голосовое, любой свой файл без подписи), и новое сообщение схлопывалось
  //    с давним — то есть исчезало из ленты, не дождавшись ответа бэкенда.
  //    Id у сообщений возрастающие, поэтому граница считается по ним.
  const serverId = Number(server.id);
  if (
    opt.optimisticAfterId !== undefined &&
    Number.isFinite(serverId) &&
    serverId <= opt.optimisticAfterId
  ) {
    return false;
  }

  // 4. Голосовые сообщения (audio / voice)
  const isOptVoice =
    opt.attachment?.type === "voice" ||
    opt.attachments?.some((a) => a.type === "voice");
  const isServerVoice =
    server.attachment?.type === "voice" ||
    server.attachments?.some((a) => a.type === "voice");
  if (isOptVoice && isServerVoice) {
    return true;
  }

  // 5. Вложения (файлы, фото, документы)
  const optAtts = opt.attachments ?? (opt.attachment ? [opt.attachment] : []);
  const serverAtts = server.attachments ?? (server.attachment ? [server.attachment] : []);
  if (optAtts.length > 0 && serverAtts.length > 0) {
    const hasMatchingName = optAtts.some((oa) =>
      serverAtts.some((sa) => sa.name && oa.name && sa.name === oa.name),
    );
    if (hasMatchingName) return true;

    // Если имена изменены бэкендом, но совпадает текст (или оба без текста)
    const optText = (opt.text ?? "").trim();
    const serverText = (server.text ?? "").trim();
    if (optText === serverText) return true;
  }

  // 6. Текстовые сообщения
  const optText = (opt.text ?? "").trim();
  const serverText = (server.text ?? "").trim();
  if (optText && serverText && optText === serverText) {
    return true;
  }

  return false;
};
