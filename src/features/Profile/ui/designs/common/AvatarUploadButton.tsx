import { Camera } from "lucide-react";
import type { IUser } from "@entities/login";
import { cn } from "@shared/lib";
import userAvatar from "../../../../../assets/images/user-avatar.jpg";
import { resolvePhotoUrl } from "../../tabs/profileInfo/profileInfoLib";
import { useProfileAvatarUpload } from "../../tabs/profileInfo/useProfileAvatarUpload";

interface IProps {
  userData: IUser | null;
  /** Размер, форма и тень; у кнопки уже есть `overflow-hidden`. */
  className?: string;
}

/** Фото профиля со сменой по клику. */
export const AvatarUploadButton = ({ userData, className }: IProps) => {
  const {
    fileInputRef,
    avatarError,
    isUploading,
    handleAvatarClick,
    handleFileChange,
    handleAvatarError,
  } = useProfileAvatarUpload({
    photoUrl: userData?.photo_url,
    photoPath: userData?.photo_path,
  });

  const photoSrc =
    (!avatarError && (userData?.photo_url || resolvePhotoUrl(userData?.photo_path))) ||
    userAvatar;

  return (
    <>
      <button
        type="button"
        onClick={handleAvatarClick}
        disabled={isUploading}
        aria-label="Изменить фото профиля"
        className={cn(
          "group relative block shrink-0 overflow-hidden border-0 p-0 outline-none cursor-pointer focus-visible:ring-4 focus-visible:ring-th-accent-400/50 disabled:opacity-60 disabled:cursor-default",
          className,
        )}
      >
        <img
          src={photoSrc}
          alt="Фото профиля"
          fetchPriority="high"
          className="w-full h-full object-cover"
          onError={handleAvatarError}
        />
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/45 text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
          <Camera size={24} />
          <span className="text-xs font-semibold">
            {isUploading ? "Загрузка…" : "Изменить фото"}
          </span>
        </span>
      </button>
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleFileChange}
      />
    </>
  );
};
