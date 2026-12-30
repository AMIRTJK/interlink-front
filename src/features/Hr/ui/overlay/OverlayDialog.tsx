import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useOverlayBehavior } from "./useOverlayBehavior";

interface IProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Окно поверх формы сотрудника: порталом, потому что стекло формы запирает fixed-потомков. */
export const OverlayDialog = ({ title, onClose, children }: IProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useOverlayBehavior(panelRef, onClose);

  return createPortal(
    <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/50 p-4">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="ui-glass-overlay flex max-h-[88dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl outline-none dark:border-th-raised dark:bg-th-base"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-100 px-6 pt-6 pb-4 dark:border-th-high">
          <h2 id={titleId} className="min-w-0 text-base font-semibold text-gray-900 dark:text-slate-100">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="cursor-pointer rounded-xl p-2 text-gray-400 outline-th-accent-500 transition-colors hover:bg-gray-100 focus-visible:outline-2 dark:text-slate-500 dark:hover:bg-th-raised"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
};
