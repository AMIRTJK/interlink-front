import { motion, AnimatePresence } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { Tooltip } from "@shared/ui";

interface IProps {
  returnToMessageId?: string | null;
  showScrollBottom?: boolean;
  onScrollToBottom?: () => void;
  onReturnToMessage?: () => void;
}

/** Плавающая кнопка: вернуться к сообщению с ответом либо в самый низ ленты. */
export const FeedJumpButton = ({
  returnToMessageId,
  showScrollBottom,
  onScrollToBottom,
  onReturnToMessage,
}: IProps) => (
  <AnimatePresence>
    {returnToMessageId ? (
      <Tooltip key="return-to-msg" title="Вернуться к сообщению с ответом">
        <motion.button
          initial={{ opacity: 0, y: 20, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.85 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          onClick={onReturnToMessage}
          aria-label="Вернуться к сообщению с ответом"
          className="absolute bottom-6 right-8 z-30 flex items-center gap-2.5 px-5 py-3 rounded-full text-[var(--th-on-accent)] font-semibold text-xs shadow-2xl transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer border border-[rgb(var(--th-on-accent-rgb)/0.3)]"
          style={{
            background: "var(--th-action-bg)",
            boxShadow: "0 8px 25px rgb(var(--th-accent-rgb) / 0.6)",
          }}
        >
          <ArrowDown className="w-4 h-4 animate-bounce text-[var(--th-on-accent)] flex-shrink-0" />
          <span>К своему сообщению</span>
        </motion.button>
      </Tooltip>
    ) : showScrollBottom ? (
      <Tooltip key="scroll-bottom" title="Прокрутить в самый низ">
        <motion.button
          initial={{ opacity: 0, y: 20, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.85 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          onClick={onScrollToBottom}
          aria-label="Прокрутить в самый низ"
          className="absolute bottom-6 right-8 z-30 w-11 h-11 rounded-full flex items-center justify-center text-[var(--th-on-accent)] shadow-2xl transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer border border-[rgb(var(--th-on-accent-rgb)/0.3)]"
          style={{
            background: "var(--th-action-bg)",
            boxShadow: "0 6px 22px rgb(var(--th-accent-rgb) / 0.55)",
          }}
        >
          <ArrowDown className="w-5 h-5 text-[var(--th-on-accent)]" />
        </motion.button>
      </Tooltip>
    ) : null}
  </AnimatePresence>
);
