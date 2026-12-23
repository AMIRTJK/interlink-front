import type { ReactNode } from "react";
import { cn } from "@shared/lib";

interface IProps {
  tone: "warning" | "info";
  children: ReactNode;
  actions?: ReactNode;
}

const TONES = {
  warning: "bg-amber-500/15 text-amber-950 dark:bg-amber-400/15 dark:text-amber-100",
  info: "bg-[rgb(var(--th-accent-rgb)/0.1)] text-slate-800 dark:bg-[rgb(var(--th-accent-rgb)/0.24)] dark:text-slate-100",
};

/** Полоса с важным сообщением над текстом страницы. */
export const Notice = ({ tone, children, actions }: IProps) => (
  <div
    role="status"
    className={cn(
      "flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl px-4 py-3 text-sm leading-5",
      TONES[tone],
    )}
  >
    <p className="m-0 min-w-52 flex-1">{children}</p>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
);
