import type { ReactNode } from "react";
import { LoaderCircle, type LucideIcon } from "lucide-react";
import { cn } from "@shared/lib";
import { HrDialog } from "../../../common";
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from "../../../Settings/common";

interface IProps {
  title: string;
  text: string;
  confirmText: string;
  icon: LucideIcon;
  isDanger?: boolean;
  isBusy?: boolean;
  isDisabled?: boolean;
  children?: ReactNode;
  onConfirm: () => void;
  onClose: () => void;
}

/** Окно действия с пояснением и, если нужно, полем ввода. */
export const ActionDialog = ({
  title,
  text,
  confirmText,
  icon: Icon,
  isDanger,
  isBusy,
  isDisabled,
  children,
  onConfirm,
  onClose,
}: IProps) => (
  <HrDialog label={title} onClose={onClose} className="max-w-md">
    <div className="min-h-0 overflow-y-auto p-6">
      <h2 className="pr-8 text-lg font-semibold leading-snug">{title}</h2>
      <p className="mt-1 text-[13px] leading-5 text-slate-600 dark:text-slate-300">{text}</p>
      {children && <div className="mt-4">{children}</div>}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className={cn(SECONDARY_BUTTON_CLASS, "h-9 px-4 text-[13px]")}
        >
          Отмена
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isBusy || isDisabled}
          className={cn(
            PRIMARY_BUTTON_CLASS,
            isDanger &&
              "bg-rose-600 outline-rose-500 hover:bg-rose-700 disabled:hover:bg-rose-600",
          )}
        >
          {isBusy ? (
            <LoaderCircle size={15} className="animate-spin motion-reduce:animate-none" aria-hidden />
          ) : (
            <Icon size={15} aria-hidden />
          )}
          {confirmText}
        </button>
      </div>
    </div>
  </HrDialog>
);
