import { Message } from "../../../model";
import { buildInitialsAvatar } from "../../../lib/chatFormat";
import type { TFeedContact } from "./model";

interface IProps {
  msg: Message;
  isMe: boolean;
  activeContact: TFeedContact;
}

export const MessageBubbleAvatar = ({ msg, isMe, activeContact }: IProps) => {
  if (isMe) {
    return (
      <img
        src={msg.senderAvatar || buildInitialsAvatar(msg.senderName || "Вы")}
        alt={msg.senderName || "Вы"}
        loading="lazy"
        decoding="async"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src =
            buildInitialsAvatar(msg.senderName || "Вы");
        }}
        className="w-8 h-8 rounded-full object-cover flex-shrink-0 self-end overflow-hidden"
        style={{
          boxShadow: "inset 0 0 0 2px var(--th-accent-border)",
        }}
      />
    );
  }

  return (
    <img
      src={msg.senderAvatar || activeContact.avatar}
      alt={msg.senderName || activeContact.name}
      loading="lazy"
      decoding="async"
      onError={(e) => {
        (e.currentTarget as HTMLImageElement).src =
          buildInitialsAvatar(msg.senderName || activeContact.name);
      }}
      className="w-8 h-8 rounded-full object-cover flex-shrink-0 self-end overflow-hidden"
      style={{
        boxShadow: "inset 0 0 0 2px var(--th-accent-border)",
      }}
    />
  );
};
