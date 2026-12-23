import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface IProps {
  Icon: LucideIcon;
  title: string;
  hint: string;
  children?: ReactNode;
}

/** Пустое место экрана с объяснением, что здесь появится. */
export const Placeholder = ({ Icon, title, hint, children }: IProps) => (
  <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
    <span
      aria-hidden
      className="flex size-12 items-center justify-center rounded-2xl bg-[rgb(var(--th-accent-rgb)/0.12)] text-th-accent-700 dark:bg-[rgb(var(--th-accent-rgb)/0.3)] dark:text-th-accent-200"
    >
      <Icon size={22} />
    </span>
    <p className="m-0 mt-1 text-[15px] font-semibold text-slate-800 dark:text-slate-100">{title}</p>
    <p className="m-0 max-w-64 text-sm leading-5 text-slate-600 dark:text-slate-300">{hint}</p>
    {children}
  </div>
);
