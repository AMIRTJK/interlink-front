import { useState } from "react";
import { CircleCheck, FileText, FileWarning, Files, LoaderCircle, Plus } from "lucide-react";
import { cn } from "@shared/lib";
import type { IEmployee } from "../../../Employees/model";
import { PANEL_CLASS } from "../../../EmployeePage/model";
import { SECONDARY_BUTTON_CLASS } from "../../../Settings/common";
import { useCreateDocuments } from "../../addDialog";
import type { IDocumentType } from "../../catalog";
import type { ILocalDocument } from "../../model";
import { FORMAT_LABELS } from "../model";

interface IProps {
  employee: IEmployee;
  types: IDocumentType[];
  onCreated: (documents: ILocalDocument[]) => void;
}

/** Обязательные документы, которых в деле ещё нет. */
export const MissingDocuments = ({ employee, types, onCreated }: IProps) => {
  const { create } = useCreateDocuments(employee);
  const [addingId, setAddingId] = useState<string | null>(null);

  const handleAdd = async (type: IDocumentType) => {
    if (addingId) return;
    setAddingId(type.id);
    try {
      onCreated(await create([type]));
    } catch {
      // Причину уже показал тост мутации.
    }
    setAddingId(null);
  };

  if (types.length === 0) {
    return (
      <p className="flex items-center gap-2 px-1 text-sm text-emerald-700 dark:text-emerald-400">
        <CircleCheck size={16} className="shrink-0" aria-hidden />
        Все обязательные документы собраны
      </p>
    );
  }

  return (
    <section className={cn(PANEL_CLASS, "p-5")} aria-labelledby="hr-folder-missing">
      <h2
        id="hr-folder-missing"
        className="flex items-center gap-2.5 text-base font-semibold text-slate-800 dark:text-slate-100"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-900/35 dark:text-amber-300">
          <FileWarning size={16} aria-hidden />
        </span>
        Недостающие документы
        <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300">
          {types.length}
        </span>
      </h2>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Этих обязательных документов у сотрудника пока нет.
      </p>
      <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {types.map((type) => {
          const isAdding = addingId === type.id;
          const FormatIcon = type.format === "a4" ? FileText : Files;
          return (
            <li
              key={type.id}
              className="ui-glass-soft flex min-w-0 items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-th-high/70 dark:bg-th-raised"
            >
              <div className="min-w-0 flex-1">
                <p className="wrap-break-word text-[13px] font-medium leading-snug text-slate-800 dark:text-slate-100">
                  {type.name}
                </p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <FormatIcon size={11} aria-hidden /> {FORMAT_LABELS[type.format]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleAdd(type)}
                aria-disabled={addingId !== null}
                aria-busy={isAdding}
                aria-label={`Добавить: ${type.name}`}
                className={cn(
                  SECONDARY_BUTTON_CLASS,
                  "shrink-0 aria-disabled:cursor-default aria-disabled:opacity-60",
                )}
              >
                {isAdding ? (
                  <LoaderCircle
                    size={14}
                    className="animate-spin motion-reduce:animate-none"
                    aria-hidden
                  />
                ) : (
                  <Plus size={14} aria-hidden />
                )}
                Добавить
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
