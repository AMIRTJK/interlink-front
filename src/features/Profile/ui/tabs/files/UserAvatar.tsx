import { useState, type MouseEvent, type WheelEvent } from "react";
import { createPortal } from "react-dom";
import { Search } from "lucide-react";
import { AvatarPreviewControls } from "@shared/ui";
import { IFileUser, resolveFilePhotoUrl, getUserFullName, getUserInitials } from "./lib";

const AVATAR_COLORS = [
  "bg-th-accent-500!",
  "bg-emerald-500!",
  "bg-rose-500!",
  "bg-amber-500!",
  "bg-sky-500!",
  "bg-purple-500!",
  "bg-teal-500!",
  "bg-pink-500!",
];

interface IProps {
  user?: IFileUser | null;
  size?: number;
  ring?: boolean;
  className?: string;
  allowPreview?: boolean;
}

export const UserAvatar = ({
  user,
  size = 32,
  ring = false,
  className = "",
  allowPreview = true,
}: IProps) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [scale, setScale] = useState(1);

  const rawPhoto =
    user?.photo_url ||
    user?.photo_path ||
    (user as any)?.avatar ||
    (user as any)?.photo ||
    (user as any)?.avatar_url ||
    (user as any)?.profile_photo_url;
  const photo = resolveFilePhotoUrl(rawPhoto);
  const colorClass = AVATAR_COLORS[(user?.id ?? 0) % AVATAR_COLORS.length];
  const ringClass = ring ? "ring-2 ring-white dark:ring-th-base" : "";
  const initials = getUserInitials(user);

  if (!photo || failed) {
    return (
      <div
        style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
        className={`rounded-full flex-shrink-0 flex items-center justify-center font-bold text-white! select-none ${colorClass} ${ringClass} ${className}`}
      >
        {initials}
      </div>
    );
  }

  const handleAvatarClick = (e: MouseEvent) => {
    if (!allowPreview) return;
    e.stopPropagation();
    setScale(1);
    setShowPreview(true);
  };

  const handleZoomIn = () => {
    setScale((s) => Math.min(Number((s + 0.25).toFixed(2)), 3));
  };

  const handleZoomOut = () => {
    setScale((s) => Math.max(Number((s - 0.25).toFixed(2)), 0.5));
  };

  const handleResetZoom = () => {
    setScale(1);
  };

  const handleWheel = (e: WheelEvent) => {
    e.stopPropagation();
    if (e.deltaY < 0) {
      handleZoomIn();
    } else {
      handleZoomOut();
    }
  };

  return (
    <>
      <div
        onClick={handleAvatarClick}
        style={{ width: size, height: size }}
        className={`group/avatar relative rounded-full flex-shrink-0 select-none overflow-hidden ${ringClass} ${
          allowPreview ? "cursor-pointer" : ""
        } ${className}`}
      >
        {!loaded && (
          <div
            className="absolute inset-0 rounded-full animate-pulse bg-slate-200 dark:bg-th-raised flex items-center justify-center font-bold text-slate-400 dark:text-zinc-500"
            style={{ fontSize: Math.round(size * 0.38) }}
          >
            {initials}
          </div>
        )}
        <img
          src={photo}
          alt={getUserFullName(user)}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`w-full h-full rounded-full object-cover transition-opacity duration-200 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
        {allowPreview && loaded && (
          <div className="absolute inset-0 bg-black/45 rounded-full flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-150">
            <Search
              size={Math.max(12, Math.round(size * 0.35))}
              className="text-white drop-shadow-sm"
              strokeWidth={2.5}
            />
          </div>
        )}
      </div>

      {showPreview &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex flex-col items-center justify-center p-4 bg-black/75 backdrop-blur-md select-none animate-in fade-in duration-150"
            onClick={(e) => {
              e.stopPropagation();
              setShowPreview(false);
            }}
            onWheel={handleWheel}
          >
            <div
              className="relative max-w-xs w-full aspect-square rounded-full flex items-center justify-center shadow-2xl overflow-hidden transition-transform duration-150 ease-out"
              style={{ transform: `scale(${scale})` }}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={photo}
                alt={getUserFullName(user)}
                decoding="async"
                className="w-full h-full rounded-full object-cover shadow-2xl"
              />
            </div>

            <AvatarPreviewControls
              scale={scale}
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              onReset={handleResetZoom}
              onClose={() => setShowPreview(false)}
            />
          </div>,
          document.body
        )}
    </>
  );
};
