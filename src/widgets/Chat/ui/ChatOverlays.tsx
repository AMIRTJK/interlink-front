import { Suspense } from "react";
import { AnimatePresence } from "framer-motion";
import type { TChatAppState } from "../lib/useChatAppState";
import {
  CallOverlayModal,
  ComposeModal,
  CreateGroupModal,
  DeleteConfirmModal,
  DeleteConversationModal,
  ForwardModal,
  IncomingCallScreen,
  StoryViewer,
  TopicMoveModal,
} from "./lazyOverlays";

// Модальные окна и полноэкранные слои чата. От оформления не зависят: истории,
// звонки, создание беседы и подтверждения удаления выглядят одинаково в любой
// теме, поэтому живут здесь, а не в оболочках, и не дублируются между ними.
// Код каждого окна грузится при первом открытии. Suspense у каждого свой и стоит
// внутри AnimatePresence: иначе загрузка одного окна скрывала бы остальные.

interface IProps {
  state: TChatAppState;
}

export const ChatOverlays = ({ state }: IProps) => {
  const {
    isDark,
    t,
    labels,
    activeContact,
    contacts,
    viewingStory,
    setViewingStory,
    incomingCall,
    callState,
    isVideoOff,
    isMuted,
    handleAcceptCall,
    handleDeclineCall,
    handleEndCall,
    setIsMuted,
    setIsVideoOff,
    setCallState,
    showComposeModal,
    setShowComposeModal,
    createDirect,
    isCreatingDirect,
    setActiveConversationId,
    showGroupModal,
    setShowGroupModal,
    createGroupAsync,
    isCreatingGroup,
    forwardingMsg,
    setForwardingMsg,
    handleForwardSend,
    movingMsg,
    setMovingMsgId,
    handleMoveSend,
    topics,
    deletingMsg,
    canDeleteDeletingMsgForEveryone,
    handleDeleteForMe,
    handleDeleteForEveryone,
    setDeletingMsgId,
    showDeleteConversation,
    setShowDeleteConversation,
    handleDeleteConversation,
  } = state;

  return (
    <>
      <AnimatePresence>
        {viewingStory && (
          <Suspense fallback={null}>
            <StoryViewer
              contact={viewingStory}
              onClose={() => setViewingStory(null)}
              hoursAgo={t.hoursAgo}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {incomingCall && activeContact && (
          <Suspense fallback={null}>
            <IncomingCallScreen
              contact={activeContact}
              callType={incomingCall.callType}
              onAccept={handleAcceptCall}
              onDecline={handleDeclineCall}
              declineLabel={t.decline}
              acceptLabel={t.accept}
              incomingVideoLabel={t.incomingVideo}
              incomingVoiceLabel={t.incomingVoice}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {callState !== "none" && activeContact && (
          <Suspense fallback={null}>
            <CallOverlayModal
              callState={callState}
              activeContact={activeContact}
              isVideoOff={isVideoOff}
              isMuted={isMuted}
              t={t}
              onEndCall={handleEndCall}
              onToggleMute={() => setIsMuted((m) => !m)}
              onToggleVideo={() => setIsVideoOff((v) => !v)}
              onClose={() => setCallState("none")}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showComposeModal && (
          <Suspense fallback={null}>
            <ComposeModal
              onClose={() => setShowComposeModal(false)}
              onSelectUser={(userId) =>
                createDirect(
                  { user_id: userId },
                  {
                    onSuccess: (conversation) => {
                      if (conversation?.id) setActiveConversationId(conversation.id);
                    },
                  },
                )
              }
              isCreating={isCreatingDirect}
              isDark={isDark}
              labels={labels}
              title={t.newMessage}
              searchPlaceholder={t.searchContacts}
              noResultsLabel={t.noContactsFound}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showGroupModal && (
          <Suspense fallback={null}>
            <CreateGroupModal
              onClose={() => setShowGroupModal(false)}
              onCreate={async (payload) => {
                const conversation = await createGroupAsync(payload);
                if (conversation?.id) setActiveConversationId(conversation.id);
                setShowGroupModal(false);
              }}
              isCreating={isCreatingGroup}
              isDark={isDark}
              labels={labels}
              t={t}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {forwardingMsg && (
          <Suspense fallback={null}>
            <ForwardModal
              message={forwardingMsg}
              contacts={contacts}
              isDark={isDark}
              t={t}
              onForwardSend={handleForwardSend}
              onClose={() => setForwardingMsg(null)}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {movingMsg && (
          <Suspense fallback={null}>
            <TopicMoveModal
              message={movingMsg}
              topics={topics.topics}
              currentTopicId={topics.activeTopicId}
              onMove={handleMoveSend}
              onClose={() => setMovingMsgId(null)}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deletingMsg && (
          <Suspense fallback={null}>
            <DeleteConfirmModal
              msgText={deletingMsg.text}
              canDeleteForEveryone={canDeleteDeletingMsgForEveryone}
              onDeleteForMe={handleDeleteForMe}
              onDeleteForEveryone={handleDeleteForEveryone}
              onCancel={() => setDeletingMsgId(null)}
              isDark={isDark}
              title={t.deleteMessage}
              subtitle={t.cannotBeUndone}
              deleteForMeLabel={t.deleteForMe}
              deleteForMeDesc={t.deleteForMeDesc}
              deleteForEveryoneLabel={t.deleteForEveryone}
              deleteForEveryoneDesc={t.deleteForEveryoneDesc}
              cancelLabel={t.cancel}
              deletingForMeLabel={t.deletingForMe}
              deletingForEveryoneLabel={t.deletingForEveryone}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDeleteConversation && activeContact && (
          <Suspense fallback={null}>
            <DeleteConversationModal
              contactName={activeContact.name}
              onDeleteForMe={handleDeleteConversation}
              onCancel={() => setShowDeleteConversation(false)}
              isDark={isDark}
              title={t.deleteConversationTitle}
              descPrefix={t.deleteConversationDesc}
              deleteForMeLabel={t.deleteConversationForMe}
              deleteForMeDesc={t.deleteConversationForMeDesc}
              cancelLabel={t.cancel}
              deletingForMeLabel={t.deletingForMe}
            />
          </Suspense>
        )}
      </AnimatePresence>
    </>
  );
};
