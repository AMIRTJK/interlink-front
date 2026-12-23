import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Check, XCircle } from "lucide-react";
import type { TEventRsvp } from "../api/useEventResponse";

interface IProps {
  response: TEventRsvp | null;
  eventTitle?: string;
  onCancel: () => void;
  onConfirm: (response: TEventRsvp) => void;
}

const CONFIRM_META: Record<
  TEventRsvp,
  { title: string; action: string; iconClassName: string; buttonClassName: string }
> = {
  accepted: {
    title: "Принять событие?",
    action: "Принять",
    iconClassName:
      "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    buttonClassName:
      "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/25",
  },
  declined: {
    title: "Отклонить событие?",
    action: "Отклонить",
    iconClassName:
      "bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400",
    buttonClassName:
      "bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 shadow-rose-500/25",
  },
};

/** Подтверждение ответа на событие: после отправки ответ изменить нельзя. */
export const EventRsvpConfirmModal = ({
  response,
  eventTitle,
  onCancel,
  onConfirm,
}: IProps) => {
  useEffect(() => {
    if (!response) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [response, onCancel]);

  if (!response) return null;

  const meta = CONFIRM_META[response];
  const Icon = response === "accepted" ? Check : XCircle;

  return createPortal(
    <div
      className="fixed inset-0 z-[1100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-rsvp-confirm-title"
        onClick={(e) => e.stopPropagation()}
        className="ui-glass-overlay w-full max-w-sm rounded-3xl bg-white dark:bg-th-base border border-zinc-200 dark:border-th-high/60 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="p-6 flex flex-col items-center text-center">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${meta.iconClassName}`}
          >
            <Icon size={26} strokeWidth={2.2} />
          </div>
          <h3
            id="event-rsvp-confirm-title"
            className="text-lg font-bold text-slate-800 dark:text-slate-100"
          >
            {meta.title}
          </h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Вы уверены, что хотите {meta.action.toLowerCase()}
            {eventTitle ? ` «${eventTitle}»` : " это событие"}? После
            подтверждения изменить ответ будет нельзя.
          </p>
          <div className="mt-6 flex w-full gap-3">
            <button
              type="button"
              onClick={onCancel}
              autoFocus
              className="flex-1 py-2.5 rounded-2xl font-semibold text-sm bg-slate-100 dark:bg-th-raised text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-th-high transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-th-accent-500/40 focus:outline-none"
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={() => onConfirm(response)}
              className={`flex-1 py-2.5 rounded-2xl font-semibold text-sm text-white shadow-lg transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-th-accent-500/40 focus:outline-none flex items-center justify-center gap-2 ${meta.buttonClassName}`}
            >
              <Icon className="w-4 h-4" />
              {meta.action}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
