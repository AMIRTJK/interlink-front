import { useId, type ReactNode } from "react";
import { cn } from "@shared/lib";

interface IProps {
  title: string;
  className?: string;
  children: ReactNode;
}

export const ProfileSectionBorderless = ({ title, className, children }: IProps) => {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className={cn("min-w-0", className)}>
      <h2
        id={titleId}
        className="mb-4 text-[13px] font-semibold uppercase leading-5 tracking-wide text-zinc-500 dark:text-zinc-400"
      >
        {title}
      </h2>
      {children}
    </section>
  );
};
