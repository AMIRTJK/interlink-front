import { CornerUpLeft } from "lucide-react";
import { Message } from "../../../model";

interface IProps {
  msg: Message;
  onJumpToMessage?: (targetId: string, returnFromId?: string) => void;
}

/** Цитата стоит над пузырём, на фоне переписки: цвета берём от поверхности, а не от пузыря. */
export const MessageReplyQuote = ({ msg, onJumpToMessage }: IProps) => {
  if (!msg.replyTo) return null;

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        console.log("[ChatMessageItem] Clicked replyTo quote box!", {
          targetId: msg.replyTo?.id,
          currentId: msg.id,
          replyToObj: msg.replyTo,
        });
        if (msg.replyTo?.id) {
          onJumpToMessage?.(msg.replyTo.id, msg.id);
        } else {
          console.warn("[ChatMessageItem] msg.replyTo has no id!", msg.replyTo);
        }
      }}
      title="Перейти к исходному сообщению"
      className="flex items-center gap-2 mb-1 px-3 py-1.5 rounded-2xl text-xs max-w-full cursor-pointer transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99] bg-[var(--th-accent-soft)] border border-[var(--th-accent-border)]"
    >
      <div className="w-1 h-6 rounded-full flex-shrink-0 bg-[var(--th-accent-text)]" />
      <CornerUpLeft className="w-3 h-3 flex-shrink-0 text-[var(--th-accent-text)]" />
      <div className="min-w-0 flex-1">
        <span className="font-semibold text-[10px] text-[var(--th-accent-text)]">
          {msg.replyTo.senderName}
        </span>
        <p className="truncate max-w-[200px] text-[var(--th-text-muted)]">
          {msg.replyTo.text}
        </p>
      </div>
    </div>
  );
};
