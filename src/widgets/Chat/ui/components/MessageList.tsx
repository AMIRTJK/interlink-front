import React, { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, MessageSquare } from "lucide-react";
import { If } from "@shared/ui";
import type { Contact, Message, ReplyPreview } from "../../model";
import { Lang, Translations } from "../../lib/translations";
import { formatChatDateDivider, getMessageDateKey } from "../../lib/chatFormat";
import { useFloatingChatDate } from "../../lib/useFloatingChatDate";
import { DateGroupSection, type IDateGroup } from "./DateGroupSection";
import { TypingIndicator } from "./messageFeed/TypingIndicator";
import { FeedJumpButton } from "./messageFeed/FeedJumpButton";

// Лента сообщений: загрузка, пустое состояние, догрузка старых при прокрутке
// вверх, индикатор набора и плавающая кнопка возврата к ответу.

interface IProps {
  currentUserId?: number | string | null;
  messages: Message[];
  activeContact: Contact;
  isLoading: boolean;
  isError: boolean;
  hasOlder: boolean;
  isLoadingOlder: boolean;
  onLoadOlder?: () => void;
  onScroll: () => void;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  typingNames: string[];
  switchDirection: number;
  hoveredMessageId: string | null;
  activeActionMsgId: string | null;
  isDark: boolean;
  lang: Lang;
  t: Translations;
  targetHighlightedMessageId?: string | null;
  returnToMessageId?: string | null;
  showScrollBottom?: boolean;
  onScrollToBottom?: () => void;
  onJumpToMessage?: (targetId: string, returnFromId?: string) => void;
  onReturnToMessage?: () => void;
  isHighlighted: (msgId: string) => boolean;
  isCurrentMatch: (msgId: string) => boolean;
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
  /** Своё пустое состояние вместо общего «Нет сообщений» (например, у топика). */
  emptyState?: React.ReactNode;
}

const chatVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

export const MessageList = ({
  currentUserId,
  messages,
  activeContact,
  isLoading,
  isError,
  hasOlder,
  isLoadingOlder,
  onLoadOlder,
  onScroll,
  scrollRef,
  typingNames,
  switchDirection,
  isDark,
  lang,
  t,
  targetHighlightedMessageId,
  returnToMessageId,
  showScrollBottom,
  onScrollToBottom,
  onJumpToMessage,
  onReturnToMessage,
  emptyState,
  ...itemProps
}: IProps) => {
  const isEmpty = !isLoading && !isError && messages.length === 0;

  const { isScrolling, handleScroll: handleFloatingDateScroll } =
    useFloatingChatDate({
      activeConversationId: activeContact.id,
    });

  const handleContainerScroll = React.useCallback(() => {
    onScroll();
    handleFloatingDateScroll();
  }, [onScroll, handleFloatingDateScroll]);

  const messageGroups = useMemo<IDateGroup[]>(() => {
    const groups: IDateGroup[] = [];
    let currentGroup: IDateGroup | null = null;

    for (const msg of messages) {
      const dateKey = getMessageDateKey(msg.createdAt) || "unknown";
      if (!currentGroup || currentGroup.dateKey !== dateKey) {
        currentGroup = {
          dateKey,
          dateText: formatChatDateDivider(msg.createdAt, lang, t),
          messages: [msg],
        };
        groups.push(currentGroup);
      } else {
        currentGroup.messages.push(msg);
      }
    }

    return groups;
  }, [messages, lang, t]);

  if (targetHighlightedMessageId || returnToMessageId) {
    console.log("[MessageList] Render with active reply state:", {
      targetHighlightedMessageId,
      returnToMessageId,
    });
  }

  return (
    <div
      className="flex-1 relative overflow-hidden"
      style={{ background: "var(--th-chat-canvas)" }}
    >
      {/* Вертикальные отступы держат ореол наведения: это box-shadow, он не
          увеличивает ни размер элемента, ни прокручиваемую область, поэтому у
          крайних сообщений его срезал край скролл-контейнера. 32px перекрывают
          вылет самой широкой тени (blur 52px ≈ 26px наружу). По горизонтали
          запас дают колонка аватара и отступы, обрезку по X держит этот
          контейнер — вложенным элементам её ставить нельзя (см. ниже). */}
      <motion.div
        ref={scrollRef}
        onScroll={handleContainerScroll}
        className="absolute inset-0 overflow-y-auto overflow-x-hidden px-3 sm:px-6 py-8 space-y-3.5"
        style={{ overflowX: "hidden" }}
      >
        <AnimatePresence mode="wait" custom={switchDirection}>
          {/* Колонке сообщений overflow ставить нельзя: `overflow-x: hidden` по
              спецификации переводит вторую ось из visible в auto, колонка
              становится своим скролл-портом и режет тени детей ровно по нижнему
              сообщению — свечение обрывалось даже при запасе у скролл-контейнера.
              Горизонтальный вылет гасит родитель. */}
          <motion.div
            key={activeContact.id}
            custom={switchDirection}
            variants={chatVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="space-y-3.5 min-h-full flex flex-col justify-start"
          >
            <div className="mt-auto" />
            <If is={hasOlder}>
              <div className="flex justify-center py-2">
                <button
                  type="button"
                  disabled={isLoadingOlder}
                  onClick={onLoadOlder}
                  className="text-xs px-3 py-1.5 rounded-full transition-all duration-150 border bg-[var(--th-chip-bg)] border-[var(--th-chip-border)] text-[var(--th-text-muted)] hover:bg-[var(--th-hover-bg)]"
                >
                  {isLoadingOlder ? "Загрузка..." : "Загрузить ещё"}
                </button>
              </div>
            </If>

            <If is={isLoading}>
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <div className="w-8 h-8 rounded-full border-2 border-[rgb(var(--th-accent-rgb))] border-t-transparent animate-spin" />
                <span className="text-xs text-[var(--th-text-faint)]">
                  {t.loadingChats || "Загрузка сообщений..."}
                </span>
              </div>
            </If>

            <If is={isError}>
              <div className="flex flex-col items-center justify-center py-16 gap-2 text-center">
                <AlertCircle className="w-8 h-8 text-[rgb(var(--th-danger-rgb))]" />
                <p className="text-sm font-medium text-[rgb(var(--th-danger-rgb))]">
                  Ошибка загрузки сообщений
                </p>
              </div>
            </If>

            <If is={isEmpty && !!emptyState}>{emptyState}</If>

            <If is={isEmpty && !emptyState}>
              <div className="flex flex-col items-center justify-center py-16 text-center gap-2">
                <MessageSquare className="w-10 h-10 text-[var(--th-text-faint)] opacity-60" />
                <p className="text-sm font-medium text-[var(--th-text-muted)]">
                  {t.noMessages}
                </p>
                <p className="text-xs text-[var(--th-text-faint)]">
                  {t.noMessagesHint}
                </p>
              </div>
            </If>

            {messageGroups.map((group) => (
              <DateGroupSection
                key={group.dateKey}
                group={group}
                isScrolling={isScrolling}
                scrollRef={scrollRef}
                currentUserId={currentUserId}
                activeContact={activeContact}
                isDark={isDark}
                lang={lang}
                t={t}
                targetHighlightedMessageId={targetHighlightedMessageId}
                onJumpToMessage={onJumpToMessage}
                {...itemProps}
              />
            ))}

            <TypingIndicator
              typingNames={typingNames}
              activeContact={activeContact}
              t={t}
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <FeedJumpButton
        returnToMessageId={returnToMessageId}
        showScrollBottom={showScrollBottom}
        onScrollToBottom={onScrollToBottom}
        onReturnToMessage={onReturnToMessage}
      />
    </div>
  );
};
