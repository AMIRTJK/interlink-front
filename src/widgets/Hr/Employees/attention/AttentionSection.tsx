import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Bell } from "lucide-react";
import type { IDocumentItem } from "../../Documents/model";
import { getDocumentPath } from "../../Documents/paths";
import type { IEmployee } from "../model";
import { hasHireDates } from "../filters";
import { AttentionPanel } from "./AttentionPanel";
import { getAttention } from "./lib";
import type { IAttentionItem } from "./model";

interface IProps {
  employees: IEmployee[];
  /** Документы всех сотрудников: из них берутся истекающие сроки. */
  documents?: IDocumentItem[];
  onOpenEmployee: (employee: IEmployee) => void;
}

/** Плашка «Требуют внимания» под кнопками списка; открывает панель справа. */
export const AttentionSection = ({ employees, documents, onOpenEmployee }: IProps) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const attention = getAttention(employees, documents);
  const { events, profiles } = attention;
  const total = events.length + profiles.length;
  if (total === 0) return null;

  const handleOpen = ({ employee, documentKey }: IAttentionItem) => {
    setIsOpen(false);
    if (documentKey) navigate(getDocumentPath(employee.id, documentKey));
    else onOpenEmployee(employee);
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
        className="group ui-glass-tint mx-auto flex w-full max-w-[590px] cursor-pointer items-center gap-3 rounded-2xl border border-th-accent-200/70 bg-th-accent-50/80 px-3.5 py-2.5 text-left outline-th-accent-500 transition-colors hover:border-th-accent-400 focus-visible:outline-2 dark:border-th-high dark:bg-th-raised/90 dark:hover:border-th-accent-500"
      >
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-th-accent-600 shadow-xs dark:bg-th-high dark:text-th-accent-300"
        >
          <Bell size={16} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
            Требуют внимания: {total}
          </span>
          <span className="block text-xs leading-4 text-slate-600 dark:text-slate-300">
            Сроки и события: {events.length} · Незаполненные профили: {profiles.length}
          </span>
        </span>
        <span className="shrink-0 text-xs font-medium text-th-accent-700 group-hover:underline dark:text-th-accent-300">
          Открыть
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <AttentionPanel
            key="attention-panel"
            attention={attention}
            hasHireDates={hasHireDates(employees)}
            onOpen={handleOpen}
            onClose={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};
