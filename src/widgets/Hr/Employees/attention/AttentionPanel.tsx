import { useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarClock, UserRoundPen, X } from "lucide-react";
import { NoBackendNote } from "../../common";
import { useDialogBehavior } from "../../common/useDialogBehavior";
import type { IEmployee } from "../model";
import { AttentionChips } from "./AttentionChips";
import { AttentionList } from "./AttentionList";
import type { TAttention, TAttentionGroup } from "./model";

interface IProps {
  attention: TAttention;
  hasHireDates: boolean;
  onOpenEmployee: (employee: IEmployee) => void;
  onClose: () => void;
}

const NO_DATES_NOTE =
  "Годовщины работы, окончание испытательного срока и сроки документов появятся здесь, когда сервер начнёт отдавать дату приёма и сроки действия документов.";
const NO_DOCUMENTS_NOTE =
  "Сроки действия документов появятся здесь, когда сервер начнёт их отдавать.";

/** Панель справа со сроками, событиями и незаполненными профилями. */
export const AttentionPanel = ({ attention, hasHireDates, onOpenEmployee, onClose }: IProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const isReducedMotion = useReducedMotion();
  const [selected, setSelected] = useState<TAttentionGroup | null>(null);
  useDialogBehavior(panelRef, onClose);

  const { events, profiles } = attention;
  // Выбранный раздел мог опустеть после обновления списка — тогда показываем всё.
  const group = selected && attention[selected].length > 0 ? selected : null;

  return createPortal(
    <div className="fixed inset-0 z-[9998] flex justify-end overflow-hidden">
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onMouseDown={onClose}
        className="absolute inset-0 bg-th-base/50"
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={
          isReducedMotion ? { duration: 0 } : { duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }
        }
        className="ui-glass-overlay relative flex h-full w-full max-w-[500px] flex-col border-l border-zinc-200 bg-white text-slate-800 shadow-2xl outline-none dark:border-th-high dark:bg-th-raised dark:text-slate-100"
      >
        <header className="shrink-0 border-b border-zinc-200 bg-[radial-gradient(340px_200px_at_100%_0%,rgb(var(--th-accent-2-rgb)/0.2),transparent_75%)] px-5 pb-4 pt-5 dark:border-th-high">
          <p className="pr-10 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-th-accent-700 dark:text-th-accent-300">
            HR · Сегодня
          </p>
          <h2 id={titleId} className="mt-1 pr-10 text-lg font-semibold leading-7">
            Требуют внимания
          </h2>
          <p className="text-[13px] leading-5 text-slate-600 dark:text-slate-300">
            Сроки, события и сведения, которые стоит проверить.
          </p>
          <AttentionChips
            counts={{ events: events.length, profiles: profiles.length }}
            value={group}
            onChange={setSelected}
          />
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-3 py-4 sm:px-4">
          {group !== "profiles" && events.length > 0 && (
            <AttentionList
              title="Сроки и события"
              Icon={CalendarClock}
              items={events}
              onOpenEmployee={onOpenEmployee}
            />
          )}
          {group !== "events" && profiles.length > 0 && (
            <AttentionList
              title="Незаполненные профили"
              Icon={UserRoundPen}
              items={profiles}
              onOpenEmployee={onOpenEmployee}
            />
          )}
          <NoBackendNote>{hasHireDates ? NO_DOCUMENTS_NOTE : NO_DATES_NOTE}</NoBackendNote>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-4 top-4 grid size-8 cursor-pointer place-items-center rounded-lg text-slate-500 outline-th-accent-500 transition-colors hover:bg-slate-500/10 hover:text-slate-800 focus-visible:outline-2 dark:text-slate-400 dark:hover:text-slate-100"
        >
          <X size={17} aria-hidden />
        </button>
      </motion.div>
    </div>,
    document.body,
  );
};
