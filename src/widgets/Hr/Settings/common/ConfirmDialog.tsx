import { TriangleAlert } from "lucide-react";
import { HrDialog } from "../../common";

interface IProps {
  title: string;
  text: string;
  confirmText: string;
  cancelText?: string;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmDialog = ({
  title,
  text,
  confirmText,
  cancelText = "Отмена",
  onConfirm,
  onClose,
}: IProps) => (
  <HrDialog label={title} onClose={onClose} className="max-w-sm">
    <div className="flex min-h-0 flex-col items-center gap-4 overflow-y-auto p-6 text-center">
      <div className="grid size-12 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400">
        <TriangleAlert size={24} aria-hidden />
      </div>
      <div className="max-w-full space-y-1">
        <h3 className="text-base font-bold">{title}</h3>
        <p className="wrap-anywhere text-xs leading-5 text-slate-600 dark:text-slate-300">{text}</p>
      </div>
      <div className="mt-2 flex w-full flex-col-reverse gap-3 min-[400px]:flex-row">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 cursor-pointer rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 outline-th-accent-500 transition-colors hover:bg-slate-500/10 focus-visible:outline-2 dark:border-th-high dark:text-slate-300"
        >
          {cancelText}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="flex-1 cursor-pointer rounded-xl bg-rose-600 px-3 py-2.5 text-sm font-medium text-white outline-offset-2 outline-rose-500 transition-colors hover:bg-rose-700 focus-visible:outline-2"
        >
          {confirmText}
        </button>
      </div>
    </div>
  </HrDialog>
);
