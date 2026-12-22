import { Settings } from "lucide-react";
import type { IProfileSlots } from "../model";
import { SettingsModalShell } from "./settings/SettingsModalShell";
import { MfaSecurity } from "./MfaSecurity";
import { ChangePassword } from "./ChangePassword";
import { WelcomeAnimationSettings } from "./WelcomeAnimationSettings";

interface IProps {
  isOpen: boolean;
  onClose: () => void;
  mfaEnabled: boolean;
  isStatusLoading: boolean;
  onRefresh: () => void;
  welcomePreview: IProfileSlots["welcomePreview"];
}

export const ProfileSettingsModal = ({
  isOpen,
  onClose,
  mfaEnabled,
  isStatusLoading,
  onRefresh,
  welcomePreview,
}: IProps) => {
  return (
    <SettingsModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Настройки"
      icon={<Settings className="h-5 w-5" />}
      width={420}
    >
      <div className="space-y-3">
        <MfaSecurity
          mfaEnabled={mfaEnabled}
          isStatusLoading={isStatusLoading}
          onRefresh={onRefresh}
        />
        <ChangePassword />
        <WelcomeAnimationSettings preview={welcomePreview} />
      </div>
    </SettingsModalShell>
  );
};
