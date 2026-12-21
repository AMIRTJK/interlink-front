import React from "react";
import { Pin } from "lucide-react";
import { If } from "@shared/ui";
import { Message } from "../../../model";
import { Translations } from "../../../lib/translations";
import { MessageMeta } from "../MessageMeta";

interface IProps {
  msg: Message;
  isMe: boolean;
  isPending: boolean;
  t: Translations;
  isTargetHighlighted: boolean;
  currentMatchMsg: boolean;
  highlighted: boolean;
  bubbleStyle: React.CSSProperties;
  isMetaInside: boolean;
  statusStyle: React.ComponentProps<typeof MessageMeta>["statusStyle"];
}

export const MessageTextBubble = ({
  msg,
  isMe,
  isPending,
  t,
  isTargetHighlighted,
  currentMatchMsg,
  highlighted,
  bubbleStyle,
  isMetaInside,
  statusStyle,
}: IProps) => (
  <div
    className={`chat-bubble px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words transition-all duration-300 ease-in-out cursor-default ${
      isTargetHighlighted
        ? `rounded-2xl ${isMe ? "rounded-br-md text-[var(--th-bubble-out-text)]" : "rounded-bl-md text-[var(--th-bubble-in-text)]"} ring-2 ring-[rgb(var(--th-accent-rgb))] scale-[1.02] shadow-[0_0_24px_rgb(var(--th-accent-2-rgb)/0.85)] animate-pulse`
        : currentMatchMsg
          ? "rounded-2xl ring-2 ring-[rgb(var(--th-warning-rgb))] text-[var(--th-text)]"
          : highlighted
            ? "rounded-2xl text-[var(--th-text)]"
            : isMe
              ? "rounded-2xl rounded-br-md text-[var(--th-bubble-out-text)]"
              : "rounded-2xl rounded-bl-md text-[var(--th-bubble-in-text)]"
    }`}
    // Оформление вправе срезать угол пузыря со стороны отправителя:
    // из классов Tailwind сторону не достать, из атрибута — можно.
    data-mine={isMe}
    style={bubbleStyle}
  >
    <If is={!!msg.pinned}>
      <span
        className={`inline-flex items-center gap-1 text-[10px] font-semibold mb-1 mr-2 px-1.5 py-0.5 rounded-md ${
          isMe
            ? "bg-[rgb(var(--th-bubble-out-on-rgb)/0.2)] text-[var(--th-bubble-out-text)] border border-[rgb(var(--th-bubble-out-on-rgb)/0.3)]"
            : "bg-[var(--th-accent-soft-strong)] text-[var(--th-accent-text)] border border-[var(--th-accent-border)]"
        }`}
      >
        <Pin className="w-3 h-3 flex-shrink-0" />
        <span>{t.pinned}</span>
      </span>
    </If>
    <span>{msg.text}</span>
    <If is={isMetaInside}>
      <MessageMeta
        time={msg.time}
        isMe={isMe}
        isPending={isPending}
        status={msg.status}
        placement="inside"
        statusStyle={statusStyle}
      />
    </If>
  </div>
);
