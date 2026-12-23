import { Settings } from "lucide-react";
import { cn } from "@shared/lib";
import { orDash } from "../../tabs/profileInfo/profileInfoLib";
import { AvatarUploadButton } from "../common/AvatarUploadButton";
import type { IProfileInfoDesignProps } from "../common/model";

export const ProfileIdentityBorderless = ({
  userData,
  gradient,
  onEdit,
}: IProfileInfoDesignProps) => (
  <section
    aria-label="Профиль"
    className="flex min-w-0 flex-col items-center text-center"
  >
    <AvatarUploadButton
      userData={userData}
      className="size-48 rounded-full shadow-lg @xl:size-64"
    />
    <h2 className="mt-6 max-w-full text-lg font-bold leading-snug text-zinc-900 wrap-anywhere dark:text-white">
      {orDash(userData?.full_name)}
    </h2>
    <div className="mt-2 max-w-full space-y-1 text-[13px] leading-5 text-zinc-500 wrap-anywhere dark:text-zinc-400">
      {userData?.position && <p>{userData.position}</p>}
      {userData?.organization?.name && <p>{userData.organization.name}</p>}
    </div>
    <button
      type="button"
      onClick={onEdit}
      className={cn(
        "mt-6 flex h-10 w-56 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-gradient-to-r text-sm font-semibold text-white shadow-md outline-offset-2 outline-th-accent-500 transition-shadow hover:shadow-lg focus-visible:outline-2",
        gradient,
      )}
    >
      <Settings size={16} />
      Настройки
    </button>
  </section>
);
