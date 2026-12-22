import { tokenControl } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { IUser } from "@entities/login";
import { lazy, Suspense, useState } from "react";
import { useGetQuery } from "@shared/lib/hooks";
import type { IProfileSlots } from "./model";
import { PersonalCabinet } from "./ui/PersonalCabinet";
import "./style.css";

const ProfileSettingsModal = lazy(() =>
  import("./ui/ProfileSettingsModal").then((m) => ({ default: m.ProfileSettingsModal })),
);

type TMePayload = Partial<IUser> & { user?: IUser };

/** auth/me отдаёт пользователя в `data`, в `data.user`, в `user` или прямо в теле. */
type TAuthMeResponse = TMePayload & { data?: TMePayload };

interface IProps {
  slots: IProfileSlots;
  currentTheme?: string;
  unreadFilesCount?: number;
  onSharedFilesViewed?: () => void;
  unreadCalendarCount?: number;
  onCalendarViewed?: () => void;
  unreadTasksCount?: number;
  onTasksViewed?: () => void;
}

export const Profile = ({
  slots,
  currentTheme,
  unreadFilesCount = 0,
  onSharedFilesViewed,
  unreadCalendarCount = 0,
  onCalendarViewed,
  unreadTasksCount = 0,
  onTasksViewed,
}: IProps) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  // Окно остаётся в дереве после закрытия, чтобы доиграла анимация выхода.
  const [isSettingsMounted, setIsSettingsMounted] = useState(false);

  const handleOpenSettings = () => {
    setIsSettingsMounted(true);
    setIsSettingsOpen(true);
  };

  const { data: rawUserData, isLoading, isFetching, refetch } = useGetQuery<undefined, TAuthMeResponse>({
    url: ApiRoutes.AUTH_ME,
    useToken: true,
    options: {
      enabled: !!tokenControl.get(),
      onSuccess: (data) => {
        const user = data?.data || data;
        if (user) {
          tokenControl.setUserData(user);
        }
      },
    },
  });

  const userData = (() => {
    const rawUser = rawUserData?.data?.user || rawUserData?.user || rawUserData?.data || rawUserData;
    if (!rawUser || typeof rawUser !== "object") return null;
    const user = { ...rawUser } as IUser;
    if (!user.full_name) {
      user.full_name = [user.last_name, user.first_name, user.middle_name]
        .filter(Boolean)
        .join(" ");
    }
    if (!user.phone && user.work_phone) {
      user.phone = user.work_phone;
    }
    return user;
  })();

  return (
    <>
      {isSettingsMounted && (
        <Suspense fallback={null}>
          <ProfileSettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            mfaEnabled={!!userData?.mfa_enabled}
            isStatusLoading={isFetching}
            onRefresh={refetch}
            welcomePreview={slots.welcomePreview}
          />
        </Suspense>
      )}

      <PersonalCabinet
        slots={slots}
        userData={userData}
        isLoading={!!isLoading}
        onOpenSettings={handleOpenSettings}
        currentTheme={currentTheme}
        unreadFilesCount={unreadFilesCount}
        onSharedFilesViewed={onSharedFilesViewed}
        unreadCalendarCount={unreadCalendarCount}
        onCalendarViewed={onCalendarViewed}
        unreadTasksCount={unreadTasksCount}
        onTasksViewed={onTasksViewed}
      />
    </>
  );
};
