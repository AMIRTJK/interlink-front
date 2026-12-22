import { Can, If } from "@shared/ui";
import { CHAT_PERMISSIONS } from "../../../model/constants";
import type { TChatAppState } from "../../../lib/useChatAppState";
import { ChatSubHeader } from "../../components/ChatSubHeader";
import { ConversationFeed } from "../../components/ConversationFeed";
import { TopicClosedNotice } from "../../components/topics";
import { MessageComposer } from "../../components/MessageComposer";

// Колонка открытой беседы классического оформления: шапка беседы, лента и поле
// ввода одним полотном. Вынесена из оболочки, чтобы та осталась про раскладку
// панелей.

interface IProps {
  state: TChatAppState;
}

export const ClassicConversation = ({ state }: IProps) => {
  const {
    t,
    activeContact,
    activeConversationId,
    topics,
    isLoadingChats,
    draftStore,
    setInput,
    showEmojiPicker,
    setShowEmojiPicker,
    EMOJI_CATEGORIES_LOCALIZED,
    pendingFiles,
    addFiles,
    handleFileChange,
    handleEmojiSelect,
    fileInputRef,
    showContactDrawer,
    setShowContactDrawer,
    showMsgSearch,
    setShowMsgSearch,
    handleMsgSearchChange,
    isRecording,
    setIsRecording,
    handleSend,
    handleSendVoice,
  } = state;

  return (
    <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-transparent">
      <If is={!activeContact}>
        <div className="flex-1 flex flex-col items-center justify-center gap-1 text-center px-6">
          <p className="text-sm font-medium text-[var(--th-text-muted)]">
            {isLoadingChats ? t.loadingChats : t.noChats}
          </p>
          <p className="text-xs text-[var(--th-text-faint)]">{t.noMessagesHint}</p>
        </div>
      </If>

      {activeContact && (
        <>
          <ChatSubHeader
            activeContact={activeContact}
            t={t}
            showMsgSearch={showMsgSearch}
            showContactDrawer={showContactDrawer}
            onToggleSearch={() => {
              setShowMsgSearch((v) => !v);
              handleMsgSearchChange("");
            }}
            onToggleDrawer={() => setShowContactDrawer((v) => !v)}
          />

          <ConversationFeed state={state} activeContact={activeContact} />

          {/* Без права chat.send поле ввода не работает, но исчезать молча оно
              не должно — иначе экран выглядит сломанным. */}
          <Can
            permission={CHAT_PERMISSIONS.SEND}
            fallback={
              <div className="px-6 py-4 border-t text-center text-xs border-[var(--th-divider)] text-[var(--th-text-faint)]">
                {t.noSendPermission}
              </div>
            }
          >
            {topics.isActiveClosed ? (
              <TopicClosedNotice className="px-6 py-4 border-t border-[var(--th-divider)]" />
            ) : (
              <MessageComposer
                draftStore={draftStore}
                onInputChange={setInput}
                onSend={handleSend}
                canSend={!!activeConversationId}
                hasPendingFiles={pendingFiles.length > 0}
                t={t}
                fileInputRef={fileInputRef}
                onFileChange={handleFileChange}
                showEmojiPicker={showEmojiPicker}
                setShowEmojiPicker={setShowEmojiPicker}
                emojiCategories={EMOJI_CATEGORIES_LOCALIZED}
                onEmojiSelect={handleEmojiSelect}
                isRecording={isRecording}
                setIsRecording={setIsRecording}
                onSendVoice={handleSendVoice}
                onAttachFiles={addFiles}
              />
            )}
          </Can>
        </>
      )}
    </main>
  );
};
