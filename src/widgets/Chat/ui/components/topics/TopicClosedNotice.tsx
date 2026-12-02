import { Lock } from "lucide-react";
import { cn } from "@shared/lib";
import { TOPIC_CLOSED_TEXT } from "../../../api/topics";

// Стоит на месте поля ввода закрытого топика: поле без объяснения выглядело бы
// сломанным.

interface IProps {
  className: string;
}

export const TopicClosedNotice = ({ className }: IProps) => (
  <div
    role="status"
    className={cn(
      "flex flex-shrink-0 items-center justify-center gap-2 text-center text-xs text-[var(--th-text-muted)]",
      className,
    )}
  >
    <Lock className="w-3.5 h-3.5 flex-shrink-0" aria-hidden />
    <span>{TOPIC_CLOSED_TEXT}</span>
  </div>
);
