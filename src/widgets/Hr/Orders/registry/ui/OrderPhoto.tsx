import { useState } from "react";
import { cn, getInitials } from "@shared/lib";
import { resolvePhotoUrl } from "../../../Employees/model";

interface IProps {
  photo: string | null;
  name: string;
  className?: string;
}

/** Фото сотрудника; имя написано рядом, поэтому диктору оно не нужно. */
export const OrderPhoto = ({ photo, name, className }: IProps) => {
  const src = resolvePhotoUrl(photo);
  const [failedSrc, setFailedSrc] = useState("");

  if (!src || failedSrc === src) {
    return (
      <span
        aria-hidden
        className={cn(
          "grid shrink-0 place-items-center bg-th-accent-100 text-lg font-bold text-th-accent-700 dark:bg-th-accent-900/60 dark:text-th-accent-200",
          className,
        )}
      >
        {getInitials(name)}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={cn("shrink-0 object-cover", className)}
    />
  );
};
