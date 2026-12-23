import type { IUser } from "@entities/login";
import { cn } from "@shared/lib";
import { NOT_SET, orDash } from "../../tabs/profileInfo/profileInfoLib";
import { getPersonalFields, getWorkFields } from "../common/profileFields";
import { ProfileFieldListBorderless } from "./ProfileFieldListBorderless";
import { ProfileSectionBorderless } from "./ProfileSectionBorderless";

interface IProps {
  userData: IUser | null;
  className?: string;
}

export const ProfileDetailsBorderless = ({ userData, className }: IProps) => {
  const bio = orDash(userData?.bio);

  return (
    <div className={cn("@container min-w-0", className)}>
      <div className="grid grid-cols-1 gap-x-10 gap-y-12 @lg:grid-cols-[fit-content(50%)_minmax(0,1fr)] @lg:gap-y-16">
        <ProfileSectionBorderless title="Личная информация" className="@lg:min-w-59">
          <ProfileFieldListBorderless fields={getPersonalFields(userData)} />
        </ProfileSectionBorderless>

        <ProfileSectionBorderless title="Рабочие данные">
          <ProfileFieldListBorderless fields={getWorkFields(userData)} />
        </ProfileSectionBorderless>

        <ProfileSectionBorderless title="Биография" className="col-span-full">
          <p
            className={cn(
              "max-w-[75rem] whitespace-pre-line text-sm font-medium leading-relaxed wrap-anywhere",
              bio === NOT_SET
                ? "text-zinc-600 dark:text-zinc-400"
                : "text-zinc-800 dark:text-zinc-200",
            )}
          >
            {bio}
          </p>
        </ProfileSectionBorderless>
      </div>
    </div>
  );
};
