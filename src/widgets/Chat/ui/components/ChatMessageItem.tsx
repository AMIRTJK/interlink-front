import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock3, Forward } from "lucide-react";
import type { Message } from "../../model";
import { getMessageBubbleStyle } from "../../lib/messageBubbleStyle";
import { If } from "@shared/ui";
import { MessageAttachments } from "./MessageAttachments";
import { ReactionPicker } from "./ReactionPicker";
import { MessageLinkPreview } from "./MessageLinkPreview";
import { MessageMeta } from "./MessageMeta";
import { useChatThemePresentation } from "../../lib/chatThemeStore";
import { useBubbleWidth } from "../../lib/useBubbleWidth";
import { MessageBubbleAvatar } from "./chatMessage/MessageBubbleAvatar";
import { MessageReplyQuote } from "./chatMessage/MessageReplyQuote";
import { MessageHoverActions } from "./chatMessage/MessageHoverActions";
import { MessageTextBubble } from "./chatMessage/MessageTextBubble";
import { MessageChips } from "./chatMessage/MessageChips";
import { getMessageAttachments } from "./chatMessage/messageActionsLib";
import type { IChatMessageItemProps } from "./chatMessage/model";


export const ChatMessageItem: React.FC<IChatMessageItemProps> = ({
  msg,
  isMe,
  activeContact,
  hoveredMessageId,
  activeActionMsgId,
  isDark,
  lang,
  t,
  highlighted,
  currentMatchMsg,
  targetHighlightedMessageId,
  onJumpToMessage,
  setHoveredMessageId,
  setActiveActionMsgId,
  handleReaction,
  handlePinMessage,
  setReplyingTo,
  setForwardingMsg,
  setDeletingMsgId,
  onMoveMessage,
  setOpenThreadMsgId,
  setShowContactDrawer,
  formatRepliesCount,
  getUnreadThreadCount,
  setMessageRef,
}) => {
  const { messageMeta, bubbleAvatars, messageStatus } = useChatThemePresentation();
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [actionMenuRect, setActionMenuRect] = useState<DOMRect | null>(null);
  const { bubbleRef, bubbleWidth } = useBubbleWidth();

  if (msg.deleted || msg.deletedForMe) return null;

  const repliesCount = msg.threadCount || 0;
  const unreadReplies = getUnreadThreadCount(msg.id, repliesCount);

  const isTargetHighlighted =
    Boolean(targetHighlightedMessageId) &&
    String(targetHighlightedMessageId) === String(msg.id);

  const isPending = msg.status === "pending" || msg.id.startsWith("temp-");

  // Статус на пузыре вложения: часы, пока сообщение уходит, затем галочка — то
  // же поведение, что у строки времени текста. У чужих сообщений статуса нет, а
  // у своих с подписью его несёт эта самая строка, поэтому дубль не рисуем.
  let attachmentStatus: NonNullable<Message["status"]> | undefined;
  if (isMe && !msg.text) {
    attachmentStatus = isPending ? "pending" : msg.status ?? "sent";
  }

  // Наведение считаем один раз на сообщение: подсветку получают и текст, и
  // вложения, и голосовое — иначе у одного сообщения разные части светятся
  // по-разному.
  const isHovered =
    hoveredMessageId === msg.id || activeActionMsgId === msg.id;

  const bubbleStyle = getMessageBubbleStyle({
    isMe,
    isDark,
    isHovered,
    isEffectivelyDeleted: false,
    isTargetHighlighted,
    currentMatchMsg,
    highlighted,
    hasThread: repliesCount > 0,
  });


  return (
    <motion.div
      key={msg.id}
      id={`chat-msg-${msg.id}`}
      data-msg-id={msg.id}
      ref={(el) => setMessageRef(msg.id, el)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.1 }}
      className={`w-full flex items-end ${isMe ? "justify-end" : "justify-start"}`}
    >
      <div className={`inline-flex items-end gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}>
        {bubbleAvatars && (
          <MessageBubbleAvatar msg={msg} isMe={isMe} activeContact={activeContact} />
        )}
        <div
          className={`chat-bubble-column flex flex-col max-w-[65vw] sm:max-w-[420px] ${isMe ? "items-end" : "items-start"} relative group`}
          onMouseEnter={() => setHoveredMessageId(msg.id)}
          onMouseLeave={() => setHoveredMessageId(null)}
        >
          {msg.scheduled && (
            <div
              className={`flex items-center gap-1 mb-1 text-[10px] font-medium ${isMe ? "self-end" : "self-start"} text-[rgb(var(--th-warning-rgb))]`}
            >
              <Clock3 className="w-3 h-3" />
              <span>
                {t.scheduled} · {msg.scheduledTime}
              </span>
            </div>
          )}
          <MessageReplyQuote msg={msg} onJumpToMessage={onJumpToMessage} />
          {msg.forwarded && (
            <div
              className={`flex items-center gap-1 mb-1 text-[10px] text-[var(--th-text-muted)] ${isMe ? "self-end" : "self-start"}`}
            >
              <Forward className="w-3 h-3" />
              <span>
                {msg.forwardedSenderName
                  ? `${t.forwardedFrom} ${msg.forwardedSenderName}`
                  : t.forwarded}
              </span>
            </div>
          )}
          <If is={!!(msg.senderName && !isMe && activeContact.isGroup)}>
            <span
              className="text-[10px] font-semibold mb-0.5 text-[var(--th-accent-text)]"
            >
              {msg.senderName}
            </span>
          </If>
          <AnimatePresence>
            {showReactionPicker && (
              <ReactionPicker
                msgId={msg.id}
                buttonRect={actionMenuRect}
                isMe={isMe}
                onSelect={(emoji) => {
                  handleReaction(msg.id, emoji);
                  setShowReactionPicker(false);
                }}
                onClose={() => setShowReactionPicker(false)}
                isDark={isDark}
              />
            )}
          </AnimatePresence>
          <div
            ref={bubbleRef}
            className={`relative max-w-full ${isMe ? "self-end" : "self-start"}`}
          >
            <AnimatePresence>
              {(hoveredMessageId === msg.id || activeActionMsgId === msg.id) && (
                <MessageHoverActions
                  msg={msg}
                  isMe={isMe}
                  isDark={isDark}
                  isPending={isPending}
                  lang={lang}
                  t={t}
                  activeContact={activeContact}
                  activeActionMsgId={activeActionMsgId}
                  actionMenuRect={actionMenuRect}
                  setActionMenuRect={setActionMenuRect}
                  setShowReactionPicker={setShowReactionPicker}
                  setActiveActionMsgId={setActiveActionMsgId}
                  handlePinMessage={handlePinMessage}
                  setReplyingTo={setReplyingTo}
                  setForwardingMsg={setForwardingMsg}
                  onMoveMessage={onMoveMessage}
                  setDeletingMsgId={setDeletingMsgId}
                  setOpenThreadMsgId={setOpenThreadMsgId}
                  setShowContactDrawer={setShowContactDrawer}
                />
              )}
            </AnimatePresence>
            <MessageAttachments
              attachments={getMessageAttachments(msg)}
              isMe={isMe}
              isDark={isDark}
              isHovered={isHovered}
              isTargetHighlighted={isTargetHighlighted}
              status={attachmentStatus}
              sendingLabel={t.sending}
            />
            {!!msg.text && (
              <MessageTextBubble
                msg={msg}
                isMe={isMe}
                isPending={isPending}
                t={t}
                isTargetHighlighted={isTargetHighlighted}
                currentMatchMsg={currentMatchMsg}
                highlighted={highlighted}
                bubbleStyle={bubbleStyle}
                isMetaInside={messageMeta === "inside"}
                statusStyle={messageStatus}
              />
            )}
            {!!msg.text && (
              <MessageLinkPreview text={msg.text} isMe={isMe} t={t} />
            )}
          </div>
          <If is={messageMeta === "below" && !!msg.text}>
            <MessageMeta
              time={msg.time}
              isMe={isMe}
              isPending={isPending}
              status={msg.status}
              placement="below"
              statusStyle={messageStatus}
            />
          </If>
          <If
            is={
              !!(
                (msg.reactions && msg.reactions.length > 0) ||
                (msg.threadCount && msg.threadCount > 0)
              )
            }
          >
            <MessageChips
              msg={msg}
              isMe={isMe}
              lang={lang}
              t={t}
              bubbleWidth={bubbleWidth}
              repliesCount={repliesCount}
              unreadReplies={unreadReplies}
              handleReaction={handleReaction}
              setOpenThreadMsgId={setOpenThreadMsgId}
              setShowContactDrawer={setShowContactDrawer}
              formatRepliesCount={formatRepliesCount}
            />
          </If>
        </div>
      </div>
    </motion.div>
  );
};
