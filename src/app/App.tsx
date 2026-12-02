import { AppRouter } from "./routes/AppRouter";
import { PageScrollRail, ToastContainer } from "@shared/ui";
import { ChatProvider } from "@widgets/Chat";
import { SessionGuard } from "@features/Profile/ui/DesktopMode";
import { RealtimeNotifications, ThemeTokens } from "./providers";

export const App = () => {
  return (
    <>
      <ThemeTokens />
      <SessionGuard>
        <ChatProvider>
          <RealtimeNotifications />
          <AppRouter />
          <PageScrollRail />
        </ChatProvider>
      </SessionGuard>
      <ToastContainer />
    </>
  );
};


