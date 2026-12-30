import { useState } from "react";
import { cn, getInitials } from "@shared/lib";

interface IProps {
  name: string;
  photo: string;
  className?: string;
}

export const PersonAvatar = ({ name, photo, className }: IProps) => {
  const [failedPhoto, setFailedPhoto] = useState("");

  if (photo && photo !== failedPhoto) {
    return (
      <img
        src={photo}
        alt=""
        width={36}
        height={36}
        loading="lazy"
        onError={() => setFailedPhoto(photo)}
        className={cn("shrink-0 object-cover", className)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center bg-linear-to-br from-th-accent-500 to-violet-600 font-semibold text-white",
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
};
