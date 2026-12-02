import { useEffect } from "react";
import { motion } from "framer-motion";
import { Hash, Lock, MessagesSquare, X } from "lucide-react";
import { Tooltip } from "@shared/ui";
import type { ITopic, TTopicId } from "../../../api/topics";
import { canMoveToTopic } from "../../../lib/chatTopics";
import type { Message } from "../../../model";
import { TOPIC_TEXTS } from "./model";

// Выбор топика для переноса сообщения. Недоступные топики не прячем, а
// подписываем причиной, иначе их отсутствие выглядит ошибкой.

interface IProps {
  message: Message;
  topics: ITopic[];
  currentTopicId: TTopicId;
  onMove: (topicId: TTopicId) => void;
  onClose: () => void;
}

const getIcon = (topic: ITopic) => {
  if (topic.status === "closed") return Lock;
  return topic.is_default ? MessagesSquare : Hash;
};

const getHint = (topic: ITopic, currentTopicId: TTopicId) => {
  if (topic.id === currentTopicId) return TOPIC_TEXTS.moveCurrent;
  return topic.status === "closed" ? TOPIC_TEXTS.moveClosed : null;
};

export const TopicMoveModal = ({ message, topics, currentTopicId, onMove, onClose }: IProps) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <motion.div
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--th-scrim)]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={TOPIC_TEXTS.moveTitle}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl bg-[var(--th-menu-bg)] border border-[var(--th-menu-border)] text-[var(--th-text)]"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--th-divider)]">
          <h3 className="font-semibold text-sm">{TOPIC_TEXTS.moveTitle}</h3>
          <Tooltip title={TOPIC_TEXTS.cancel}>
            <button
              type="button"
              autoFocus
              onClick={onClose}
              aria-label={TOPIC_TEXTS.cancel}
              className="w-7 h-7 rounded-full flex items-center justify-center transition-colors duration-200 hover:bg-[var(--th-hover-bg-strong)] text-[var(--th-text-muted)]"
            >
              <X className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>
        <div className="px-5 py-3 border-b border-[var(--th-divider)] bg-[var(--th-chip-bg)] text-xs text-[var(--th-text-muted)]">
          {message.text && <p className="line-clamp-2 italic">«{message.text}»</p>}
          <p>{TOPIC_TEXTS.moveHint}</p>
        </div>
        <div className="max-h-64 overflow-y-auto py-2">
          {topics.map((topic) => {
            const Icon = getIcon(topic);
            const hint = getHint(topic, currentTopicId);
            return (
              <button
                key={topic.id ?? "general"}
                type="button"
                disabled={!canMoveToTopic(topic, currentTopicId)}
                onClick={() => onMove(topic.id)}
                className="w-full flex items-center gap-3 px-5 py-2.5 text-left transition-colors duration-200 enabled:hover:bg-[var(--th-hover-bg)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Icon className="w-4 h-4 flex-shrink-0 text-[var(--th-accent-text)]" aria-hidden />
                <span className="min-w-0">
                  <span className="block text-sm truncate">{topic.title}</span>
                  {hint && (
                    <span className="block text-[11px] text-[var(--th-text-muted)]">{hint}</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
