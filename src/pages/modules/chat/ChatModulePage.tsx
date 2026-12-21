import { ErrorBoundary, renderBlockErrorFallback } from "@shared/ui";
import { ChatPage } from "@widgets/Chat";

export const ChatModulePage = () => {
  return (
    <ErrorBoundary name="chat" fallback={renderBlockErrorFallback}>
      <ChatPage />
    </ErrorBoundary>
  );
};
