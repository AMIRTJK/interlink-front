import React from "react";
import { Contact, Message, ReplyPreview } from "../../../model";
import { Lang, Translations } from "../../../lib/translations";

export interface IChatMessageItemProps {
  msg: Message;
  isMe: boolean;
  activeContact: Contact;
  hoveredMessageId?: string | null;
  activeActionMsgId?: string | null;
  isDark: boolean;
  lang: Lang;
  t: Translations;
  highlighted: boolean;
  currentMatchMsg: boolean;
  setHoveredMessageId: (id: string | null) => void;
  setActiveActionMsgId: React.Dispatch<React.SetStateAction<string | null>>;
  handleReaction: (msgId: string, emoji: string) => void;
  handlePinMessage: (msgId: string) => void;
  setReplyingTo: (reply: ReplyPreview | null) => void;
  setForwardingMsg: (msg: Message | null) => void;
  onMoveMessage?: (msgId: string) => void;
  setDeletingMsgId: (id: string | null) => void;
  setOpenThreadMsgId: (id: string | null) => void;
  setShowContactDrawer: (show: boolean) => void;
  formatRepliesCount: (count: number, lang: Lang) => string;
  /** Сколько ответов треда человек ещё не видел. */
  getUnreadThreadCount: (msgId: string, repliesCount: number) => number;
  setMessageRef: (id: string, el: HTMLDivElement | null) => void;
  targetHighlightedMessageId?: string | null;
  onJumpToMessage?: (targetId: string, returnFromId?: string) => void;
}
