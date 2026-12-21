import { Message } from "../../../model";
import { Lang, Translations } from "../../../lib/translations";

export const getMessageAttachments = (msg: Message) =>
  msg.attachments ?? (msg.attachment ? [msg.attachment] : []);

/** Текст цитаты при ответе: у вложения вместо текста — иконка и имя файла. */
export const buildReplyText = (msg: Message, t: Translations): string => {
  const firstAtt = getMessageAttachments(msg)[0];
  const icon = firstAtt
    ? firstAtt.type === "image"
      ? "📷 "
      : firstAtt.type === "voice"
        ? "🎤 "
        : "📁 "
    : "";
  return firstAtt
    ? msg.text
      ? `${icon}${msg.text}`
      : `${icon}${firstAtt.name || t.attachmentLabel || "Вложение"}`
    : msg.text;
};

export const getPinLabel = (pinned: boolean | undefined, lang: Lang): string => {
  if (pinned) {
    return lang === "ru" ? "Открепить" : lang === "tg" ? "Ҷудо кардан" : "Unpin";
  }
  return lang === "ru" ? "Закрепить" : lang === "tg" ? "Маҳкам кардан" : "Pin";
};
