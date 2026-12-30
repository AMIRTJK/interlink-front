import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { SECONDARY_BUTTON_CLASS } from "../../../Settings/common";

interface IAction {
  label: string;
  onClick: () => void;
}

/** Вопрос над листом, на который надо ответить: какой из текстов оставить. */
export const SheetNotice = ({ actions, children }: { actions: IAction[]; children: ReactNode }) => (
  <div
    role="alert"
    className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-[13px] leading-5 text-amber-900 dark:border-amber-800/50 dark:bg-amber-900/25 dark:text-amber-200"
  >
    <TriangleAlert size={16} className="shrink-0" aria-hidden />
    <p className="min-w-0 flex-1 basis-56">{children}</p>
    <div className="flex flex-wrap gap-2">
      {actions.map(({ label, onClick }) => (
        <button key={label} type="button" onClick={onClick} className={SECONDARY_BUTTON_CLASS}>
          {label}
        </button>
      ))}
    </div>
  </div>
);
