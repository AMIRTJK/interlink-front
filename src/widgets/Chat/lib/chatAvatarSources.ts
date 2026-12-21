import { getEnvVar } from "@shared/config";
import type {
  IChatAttachment,
  IChatConversation,
  IChatMember,
  IChatMessage,
  IChatUser,
} from "../model";
import { chatUrls } from "../api/chatUrls";
import { buildInitialsAvatar, resolveAttachmentType } from "./chatFormat";
import type { IMapContext } from "./chatMapContext";
import { getPeer } from "./chatMembers";

export const resolvePhotoUrl = (path?: string | null): string => {
  if (!path) return "";
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:") ||
    path.startsWith("blob:")
  ) {
    return path;
  }
  const apiHost = getEnvVar("VITE_API_URL") || "";
  const host = apiHost.endsWith("/") ? apiHost.slice(0, -1) : apiHost;
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${host}${p}`;
};

export const resolveMedia = (
  source: string | null | undefined,
  ctx: IMapContext,
  fallbackName: string,
) => {
  if (!source) return buildInitialsAvatar(fallbackName);
  if (ctx.media[source]) return ctx.media[source];
  const normalized = source.startsWith("/") ? source : `/${source}`;
  if (ctx.media[normalized]) return ctx.media[normalized];
  if (
    source.startsWith("http://") ||
    source.startsWith("https://") ||
    source.startsWith("data:") ||
    source.startsWith("blob:")
  ) {
    return source;
  }
  return resolvePhotoUrl(source) || buildInitialsAvatar(fallbackName);
};

/**
 * Откуда брать картинку беседы. Возвращает `null`, если аватара нет —
 * тогда рисуется заглушка с инициалами.
 */
export const getConversationAvatarSource = (
  conversation: IChatConversation,
  currentUserId: number | null,
): string | null => {
  if (conversation.type === "direct") {
    const peer = getPeer(conversation, currentUserId);
    return getUserAvatarSource(peer);
  }
  if (conversation.avatar_url) return conversation.avatar_url;
  if (conversation.avatar_path) return conversation.avatar_path;
  const cAny = conversation as unknown as Record<string, unknown>;
  if (typeof cAny.avatar === "string") return cAny.avatar;
  if (typeof cAny.photo_url === "string") return cAny.photo_url;
  if (typeof cAny.photo_path === "string") return cAny.photo_path;
  return conversation.avatar_path ? chatUrls.avatar(conversation.id) : null;
};

export const getUserAvatarSource = (
  user: Partial<IChatUser & { avatar?: string | null; avatar_url?: string | null; avatar_path?: string | null; photo?: string | null }> | null | undefined,
) => {
  if (!user) return null;
  return (
    user.photo_url ??
    user.photo_path ??
    user.avatar_url ??
    user.avatar_path ??
    user.avatar ??
    user.photo ??
    null
  );
};

/** Превью вложения в изображении — приватный файл, отданный inline. */
export const getAttachmentPreviewSource = (attachment: IChatAttachment) =>
  resolveAttachmentType(attachment.type, attachment.mime_type) === "image"
    ? chatUrls.attachment(attachment.id, true)
    : null;

/** Источники аватаров и превью беседы, ленты и треда. */
export const collectMediaSources = (
  conversations: IChatConversation[],
  activeDetails: IChatConversation | null | undefined,
  activeMembers: IChatMember[],
  rawMessages: IChatMessage[],
  rawThread: IChatMessage[],
  currentUserId: number | null,
) => {
  const sources: (string | null)[] = [];
  conversations.forEach((conversation) =>
    sources.push(getConversationAvatarSource(conversation, currentUserId)),
  );
  if (activeDetails) {
    sources.push(getConversationAvatarSource(activeDetails, currentUserId));
    activeMembers.forEach((member) => sources.push(getUserAvatarSource(member)));
  }
  [...rawMessages, ...rawThread].forEach((message) => {
    sources.push(getUserAvatarSource(message.sender));
    (message.attachments ?? []).forEach((attachment) =>
      sources.push(getAttachmentPreviewSource(attachment)),
    );
  });
  return sources;
};
