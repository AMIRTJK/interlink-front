import type {
  Contact,
  Message,
  MessageAttachment,
  ChatMediaItem,
  IChatAttachment,
  IChatConversation,
  IChatMessage,
  IChatUser,
} from "../model";
import { parseTopicId } from "../api/topics";
import {
  formatFileSize,
  formatMessageTime,
  msToSeconds,
  resolveAttachmentType,
} from "./chatFormat";
import { ME, type IChatLabels, type IMapContext } from "./chatMapContext";
import { getPeer } from "./chatMembers";
import {
  getAttachmentPreviewSource,
  getConversationAvatarSource,
  getUserAvatarSource,
  resolveMedia,
} from "./chatAvatarSources";

export { ME } from "./chatMapContext";
export type { IChatLabels, IMapContext } from "./chatMapContext";
export { getPeer, normalizeMember, normalizeMembers } from "./chatMembers";
export {
  getAttachmentPreviewSource,
  getConversationAvatarSource,
  getUserAvatarSource,
  resolveMedia,
  resolvePhotoUrl,
} from "./chatAvatarSources";
export { isOptimisticMatch } from "./optimisticMatch";

/** Короткое описание последнего сообщения для списка бесед. */
export const describeMessage = (
  message: IChatMessage | null | undefined,
  labels: IChatLabels,
): string => {
  if (!message) return "";
  if (message.is_deleted_for_everyone || message.is_deleted_for_me) return "";

  const [firstAtt] = message.attachments ?? [];
  if (firstAtt) {
    const type = resolveAttachmentType(firstAtt.type, firstAtt.mime_type);
    const icon = type === "image" ? "📷 " : type === "voice" ? "🎤 " : "📁 ";
    if (message.body) {
      return `${icon}${message.body}`;
    }
    return `${icon}${firstAtt.original_name ?? firstAtt.name ?? (type === "voice" ? labels.voiceMessage : labels.attachment)}`;
  }

  if (message.body) return message.body;
  if (message.kind === "voice") return `🎤 ${labels.voiceMessage}`;
  return labels.attachment;
};

export const mapAttachment = (
  attachment: IChatAttachment,
  ctx: IMapContext,
): MessageAttachment => {
  const type = resolveAttachmentType(attachment.type, attachment.mime_type);
  const previewSource = getAttachmentPreviewSource(attachment);

  return {
    attachmentId: attachment.id,
    name:
      attachment.original_name ??
      attachment.name ??
      (type === "voice" ? ctx.labels.voiceMessage : ctx.labels.attachment),
    size: formatFileSize(attachment.size),
    type,
    preview: previewSource ? ctx.media[previewSource] : undefined,
    mimeType: attachment.mime_type ?? undefined,
    duration: msToSeconds(attachment.duration_ms),
  };
};

export const mapMessage = (message: IChatMessage, ctx: IMapContext): Message => {
  const senderId = message.sender_id ?? message.sender?.id ?? null;
  // Своё сообщение определяет бэкенд (`is_mine`); сравнение с текущим id —
  const isMine =
    Boolean(message.is_mine) ||
    (senderId != null &&
      ctx.currentUserId != null &&
      String(senderId) === String(ctx.currentUserId));
  const attachments = (message.attachments ?? []).map((item) =>
    mapAttachment(item, ctx),
  );

  const isDeletedForEveryone = Boolean(message.is_deleted_for_everyone);
  const isDeletedForMe = Boolean(message.is_deleted_for_me);
  const text = isDeletedForEveryone
    ? ctx.labels.deleted
    : isDeletedForMe
      ? ctx.labels.deletedForMe
      : (message.body ?? "");

  return {
    id: String(message.id),
    clientUuid: message.client_uuid ?? undefined,
    senderId: isMine ? ME : String(senderId ?? ""),
    senderName: isMine ? ctx.labels.you : (message.sender?.full_name ?? ""),
    senderAvatar: resolveMedia(
      getUserAvatarSource(message.sender),
      ctx,
      message.sender?.full_name ?? "?",
    ),
    text,
    time: formatMessageTime(message.created_at),
    createdAt: message.created_at ?? message.sent_at ?? undefined,
    status: message.status === "scheduled" ? "sent" : (message.status ?? "sent"),
    attachment: attachments[0],
    attachments: attachments.length ? attachments : undefined,
    reactions: (message.reactions ?? []).map((reaction) => ({
      emoji: reaction.emoji,
      count: reaction.count ?? 1,
      reactedByMe: Boolean(reaction.reacted_by_me),
    })),
    pinned: Boolean(message.is_pinned),
    replyTo:
      message.reply_to &&
      !message.reply_to.is_deleted_for_everyone &&
      !message.reply_to.is_deleted_for_me
        ? {
            id: String(message.reply_to.id),
            senderName: message.reply_to.sender?.full_name ?? "",
            text: describeMessage(message.reply_to, ctx.labels),
          }
        : undefined,
    forwarded: Boolean(
      message.forwarded ??
        message.forwarded_from_id ??
        message.forwarded_from ??
        (message as unknown as Record<string, unknown>).forwarded_from_name,
    ),
    forwardedSenderName:
      (message.forwarded_from as { sender?: IChatUser } | undefined)?.sender?.full_name ??
      (message.forwarded_from as IChatUser | undefined)?.full_name ??
      ((message as unknown as Record<string, unknown>).forwarded_from_user as IChatUser | undefined)?.full_name ??
      ((message as unknown as Record<string, unknown>).forwarded_from_name as string | undefined) ??
      ((message as unknown as Record<string, unknown>).forwarded_sender_name as string | undefined) ??
      ((message as unknown as Record<string, unknown>).forward_sender_name as string | undefined) ??
      undefined,
    threadCount: message.thread_count ?? 0,
    topicId: parseTopicId(message.topic_id),
    deleted: isDeletedForEveryone,
    deletedForMe: isDeletedForMe,
    scheduled: message.status === "scheduled",
    scheduledTime: message.scheduled_at
      ? formatMessageTime(message.scheduled_at)
      : undefined,
  };
};

export const mapConversation = (
  conversation: IChatConversation,
  ctx: IMapContext,
): Contact => {
  const peer = getPeer(conversation, ctx.currentUserId);
  const name =
    conversation.display_title ??
    conversation.title ??
    peer?.full_name ??
    `#${conversation.id}`;

  return {
    id: String(conversation.id),
    name,
    avatar: resolveMedia(
      getConversationAvatarSource(conversation, ctx.currentUserId),
      ctx,
      name,
    ),
    lastMessage: describeMessage(conversation.last_message, ctx.labels),
    lastMessageAt:
      conversation.last_message?.created_at ?? conversation.updated_at ?? undefined,
    online: Boolean(peer?.is_online),
    isGroup: conversation.type === "group",
    unreadCount: conversation.unread_count ?? 0,
    position: peer?.position ?? undefined,
    lastSeenAt: peer?.last_seen_at ?? undefined,
    isStarred: Boolean(conversation.is_starred),
    isMuted: Boolean(conversation.is_muted),
    membersCount: conversation.members_count ?? conversation.members?.length,
    myRole: conversation.my_role,
    peerId: peer?.id,
  };
};

/** Сотрудник в списке выбора — та же карточка контакта, но без беседы. */
export const mapUserToContact = (user: IChatUser, ctx: IMapContext): Contact => ({
  id: String(user.id),
  name: user.full_name,
  avatar: resolveMedia(getUserAvatarSource(user), ctx, user.full_name),
  lastMessage: user.position ?? "",
  online: Boolean(user.is_online),
  position: user.position ?? undefined,
  lastSeenAt: user.last_seen_at ?? undefined,
  peerId: user.id,
});

export const mapMediaItem = (
  attachment: IChatAttachment,
  ctx: IMapContext,
): ChatMediaItem => {
  const previewSource = getAttachmentPreviewSource(attachment);
  return {
    id: attachment.id,
    name: attachment.original_name ?? attachment.name ?? ctx.labels.attachment,
    size: formatFileSize(attachment.size),
    type: resolveAttachmentType(attachment.type, attachment.mime_type),
    preview: previewSource ? ctx.media[previewSource] : undefined,
  };
};
