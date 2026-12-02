import { useOutletContext } from "react-router-dom";
import { Profile } from "@features/Profile";
import { useFileShareNotifications } from "@features/notifications";

export const ProfilePage = () => {
  const { currentTheme } = useOutletContext<{ currentTheme: string }>();
  const { unreadCount: unreadFilesCount, markAsRead: markFilesRead } =
    useFileShareNotifications();

  return (
    <div className="mb-4">
      <Profile
        currentTheme={currentTheme}
        unreadFilesCount={unreadFilesCount}
        onSharedFilesViewed={markFilesRead}
      />
    </div>
  );
};
