import React from "react";
import { motion } from "framer-motion";
import { MoreHorizontal } from "lucide-react";
import { Message, ReplyPreview } from "../../../model";
import { Lang, Translations } from "../../../lib/translations";
import { MessageActionMenu } from "../MessageActionMenu";
import { buildReplyText, getPinLabel } from "./messageActionsLib";
import type { TFeedContact } from "./model";

interface IProps {
  msg: Message;
  isMe: boolean;
  isDark: boolean;
  isPending: boolean;
  lang: Lang;
  t: Translations;
  activeContact: TFeedContact;
  isMenuOpen: boolean;
  actionMenuRect: DOMRect | null;
  setActionMenuRect: (rect: DOMRect) => void;
  setShowReactionPicker: (show: boolean) => void;
  setActiveActionMsgId: React.Dispatch<React.SetStateAction<string | null>>;
  handlePinMessage: (msgId: string) => void;
  setReplyingTo: (reply: ReplyPreview | null) => void;
  setForwardingMsg: (msg: Message | null) => void;
  onMoveMessage?: (msgId: string) => void;
  setDeletingMsgId: (id: string | null) => void;
  setOpenThreadMsgId: (id: string | null) => void;
  setShowContactDrawer: (show: boolean) => void;
}

export const MessageHoverActions = ({
  msg,
  isMe,
  isDark,
  isPending,
  lang,
  t,
  activeContact,
  isMenuOpen,
  actionMenuRect,
  setActionMenuRect,
  setShowReactionPicker,
  setActiveActionMsgId,
  handlePinMessage,
  setReplyingTo,
  setForwardingMsg,
  onMoveMessage,
  setDeletingMsgId,
  setOpenThreadMsgId,
  setShowContactDrawer,
}: IProps) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className={`absolute top-1/2 -translate-y-1/2 ${isMe ? "-left-9" : "-right-9"} flex items-center z-30`}
  >
    <button
      onClick={(e) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        setActionMenuRect(rect);
        setActiveActionMsgId((prev) => (prev === msg.id ? null : msg.id));
      }}
      aria-label="Действия"
      className="w-6 h-6 rounded-full shadow-md flex items-center justify-center transition-all duration-200 ease-in-out hover:scale-110 text-[var(--th-text-muted)] hover:bg-[var(--th-hover-bg-strong)]"
      style={{
        background: "var(--th-chip-bg)",
        border: "1px solid var(--th-chip-border)",
      }}
    >
      <MoreHorizontal className="w-3.5 h-3.5" />
    </button>
    {isMenuOpen && (
      <MessageActionMenu
        buttonRect={actionMenuRect}
        isMe={isMe}
        isDark={isDark}
        onReactionClick={() => {
          setShowReactionPicker(true);
          setActiveActionMsgId(null);
        }}
        onReply={() => {
          setReplyingTo({
            id: msg.id,
            senderName: msg.senderName || (isMe ? t.you : activeContact.name),
            text: buildReplyText(msg, t),
          });
          setActiveActionMsgId(null);
        }}
        onForward={() => {
          setForwardingMsg(msg);
          setActiveActionMsgId(null);
        }}
        onMove={
          onMoveMessage && !isPending
            ? () => {
                onMoveMessage(msg.id);
                setActiveActionMsgId(null);
              }
            : undefined
        }
        onDelete={() => {
          setDeletingMsgId(msg.id);
          setActiveActionMsgId(null);
        }}
        onThread={() => {
          setOpenThreadMsgId(msg.id);
          setShowContactDrawer(false);
          setActiveActionMsgId(null);
        }}
        onPin={() => {
          handlePinMessage(msg.id);
          setActiveActionMsgId(null);
        }}
        pinLabel={getPinLabel(msg.pinned, lang)}
        onClose={() => setActiveActionMsgId(null)}
      />
    )}
  </motion.div>
);
