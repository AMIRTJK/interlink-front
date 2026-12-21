import { AppRouter } from "./routes/AppRouter";
import { OfflineBanner, PageScrollRail, ToastContainer } from "@shared/ui";
import { ChatProvider } from "@widgets/Chat";
import { SessionGuard } from "@features/Profile/ui/DesktopMode";
import { RealtimeNotifications, ThemeTokens } from "./providers";

export const App = () => {
  return (
    <>
      <ThemeTokens />
      <OfflineBanner />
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


