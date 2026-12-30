import { useState } from "react";
import { cn } from "@shared/lib";
import type { IEmployee } from "../../Employees/model";
import { CARD_CLASS } from "../common";
import { DictionaryPanel } from "./DictionaryPanel";
import { DICTIONARY_IDS, DICTIONARY_LABELS, type TDictionaries, type TDictionaryId } from "./model";

interface IProps {
  dictionaries: TDictionaries;
  employees: IEmployee[];
  updateDictionaries: (change: (current: TDictionaries) => TDictionaries) => boolean;
  onDirtyChange: (isDirty: boolean) => void;
  guard: (action: () => void) => void;
}

export const DictionariesTab = ({
  dictionaries,
  employees,
  updateDictionaries,
  onDirtyChange,
  guard,
}: IProps) => {
  const [activeId, setActiveId] = useState<TDictionaryId>("departments");
  return (
    <div className="grid items-start gap-4 md:grid-cols-[210px_minmax(0,1fr)]">
      <nav aria-label="Общие справочники" className={cn(CARD_CLASS, "min-w-0 p-3")}>
        <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-[0.1em] text-slate-600 dark:text-slate-300">
          Общие справочники
        </p>
        <div className="flex gap-1 overflow-x-auto p-0.5 md:flex-col">
          {DICTIONARY_IDS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (id !== activeId) guard(() => setActiveId(id));
              }}
              aria-current={id === activeId}
              className={cn(
                "cursor-pointer whitespace-nowrap rounded-xl px-3 py-2 text-left text-[13px] font-medium outline-th-accent-500 transition-colors focus-visible:outline-2",
                id === activeId
                  ? "bg-th-accent-100/60 text-th-accent-700 dark:bg-th-accent-950/50 dark:text-th-accent-400"
                  : "text-slate-700 hover:bg-slate-500/10 dark:text-slate-200",
              )}
            >
              {DICTIONARY_LABELS[id]}
            </button>
          ))}
        </div>
      </nav>
      <DictionaryPanel
        key={activeId}
        id={activeId}
        items={dictionaries[activeId]}
        employees={employees}
        onChange={(change) =>
          updateDictionaries((current) => ({ ...current, [activeId]: change(current[activeId]) }))
        }
        onDirtyChange={onDirtyChange}
        guard={guard}
      />
    </div>
  );
};
