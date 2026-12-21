import { MessageSquare } from "lucide-react";
import { If } from "@shared/ui";
import { Message } from "../../../model";
import { Lang, Translations } from "../../../lib/translations";

interface IProps {
  msg: Message;
  isMe: boolean;
  lang: Lang;
  t: Translations;
  bubbleWidth: number | null;
  repliesCount: number;
  unreadReplies: number;
  handleReaction: (msgId: string, emoji: string) => void;
  setOpenThreadMsgId: (id: string | null) => void;
  setShowContactDrawer: (show: boolean) => void;
  formatRepliesCount: (count: number, lang: Lang) => string;
}

export const MessageChips = ({
  msg,
  isMe,
  lang,
  t,
  bubbleWidth,
  repliesCount,
  unreadReplies,
  handleReaction,
  setOpenThreadMsgId,
  setShowContactDrawer,
  formatRepliesCount,
}: IProps) => (
  <div
    className={`flex flex-wrap gap-1.5 mt-1.5 ${
      isMe ? "self-end justify-end" : "self-start justify-start"
    }`}
    // Ширина пузыря ограничивает строку чипов, чтобы реакции
    // переносились под сообщением, а не тянулись за него. Но у
    // короткого сообщения пузырь уже самого чипа, поэтому нижняя
    // граница — содержимое: min-width по спецификации сильнее
    // max-width, и строка расширяется ровно до самого широкого чипа.
    style={{
      maxWidth: bubbleWidth ? `${bubbleWidth}px` : "100%",
      minWidth: "min-content",
    }}
  >
    <If is={!!(msg.reactions && msg.reactions.length > 0)}>
      <>
        {msg.reactions?.map((r) => (
          <button
            key={r.emoji}
            onClick={() => handleReaction(msg.id, r.emoji)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-all duration-150 ease-in-out hover:scale-110 active:scale-95 select-none"
            style={{
              background: r.reactedByMe
                ? "rgb(var(--th-accent-rgb) / 0.25)"
                : "var(--th-chip-bg)",
              border: r.reactedByMe
                ? "1px solid rgb(var(--th-accent-rgb) / 0.5)"
                : "1px solid var(--th-chip-border)",
            }}
          >
            <span className="text-xs leading-none">{r.emoji}</span>
            <span className="text-[10px] font-semibold text-[var(--th-text-muted)]">
              {r.count}
            </span>
          </button>
        ))}
      </>
    </If>
    <If is={repliesCount > 0}>
      <button
        onClick={() => {
          setOpenThreadMsgId(msg.id);
          setShowContactDrawer(false);
        }}
        aria-label={
          unreadReplies > 0
            ? `${formatRepliesCount(repliesCount, lang)}, ${t.newReplies}: ${unreadReplies}`
            : formatRepliesCount(repliesCount, lang)
        }
        className="flex flex-shrink-0 items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap transition-all duration-200 ease-in-out hover:scale-105 cursor-pointer text-[var(--th-accent-text)]"
        style={{
          background: "var(--th-accent-soft-strong)",
          // Непрочитанный тред тянет взгляд контуром и тенью: цвет
          // чипа остаётся прежним, меняется только его заметность.
          border: unreadReplies
            ? "1px solid rgb(var(--th-danger-rgb) / 0.65)"
            : "1px solid var(--th-accent-border)",
          boxShadow: unreadReplies
            ? "0 2px 12px rgb(var(--th-danger-rgb) / 0.35)"
            : "0 2px 10px rgb(var(--th-accent-rgb) / 0.2)",
        }}
      >
        <MessageSquare className="w-3 h-3 flex-shrink-0 text-[var(--th-accent-text)]" />
        <span>{formatRepliesCount(repliesCount, lang)}</span>
        <If is={unreadReplies > 0}>
          <span className="min-w-4 h-4 px-1 flex-shrink-0 rounded-full bg-[rgb(var(--th-danger-rgb))] text-[var(--th-on-accent)] text-[9px] font-bold flex items-center justify-center">
            +{unreadReplies}
          </span>
        </If>
      </button>
    </If>
  </div>
);
