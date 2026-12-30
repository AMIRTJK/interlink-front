import { ChevronDown, TriangleAlert } from "lucide-react";
import type { IDocumentType } from "../catalog";
import { getMissingFields, type ITemplateContext } from "../templates";
import { FIELD_LABELS } from "../templates/fields";

interface IProps {
  types: IDocumentType[];
  context: ITemplateContext;
  isRequisitesError: boolean;
}

/** Сервер их не отдаёт, поэтому в карточке сотрудника заполнить их негде. */
const NOT_IN_API: string[] = [FIELD_LABELS.hireDate, FIELD_LABELS.currency];

/** Каких сведений не хватает выбранным документам. Созданию не мешает. */
export const MissingFields = ({ types, context, isRequisitesError }: IProps) => {
  const rows = types
    .map(({ id, name }) => ({ id, name, fields: getMissingFields(id, context) }))
    .filter(({ fields }) => fields.length > 0);
  const fields = [...new Set(rows.flatMap((row) => row.fields))];
  if (fields.length === 0) return null;

  return (
    <details className="group rounded-xl border border-amber-300/60 bg-amber-50 text-xs leading-5 text-amber-900 dark:border-amber-800/50 dark:bg-amber-900/25 dark:text-amber-200">
      <summary className="flex cursor-pointer list-none items-start gap-2 rounded-xl px-3 py-2 outline-th-accent-500 focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
        <TriangleAlert size={14} className="mt-[3px] shrink-0" aria-hidden />
        <span className="line-clamp-2 min-w-0 flex-1 group-open:line-clamp-none">
          <b className="font-semibold">Не хватает сведений:</b> {fields.join(", ")}.
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-semibold">
          <span className="max-sm:sr-only">Где именно</span>
          <ChevronDown
            size={14}
            aria-hidden
            className="mt-[3px] transition-transform group-open:rotate-180 motion-reduce:transition-none sm:mt-0"
          />
        </span>
      </summary>
      <div className="max-h-32 overflow-y-auto overscroll-contain px-3 pb-2 pl-[34px]">
        <ul className="space-y-0.5">
          {rows.map((row) => (
            <li key={row.id}>
              <b className="font-semibold">{row.name}:</b> {row.fields.join(", ")}
            </li>
          ))}
        </ul>
        <p className="mt-1.5">
          Документы создать можно: на месте этих сведений в тексте останутся подчёркнутые пропуски.
          Данные сотрудника заполняются в его карточке, реквизиты и руководитель организации — в
          «Настройках HR».
        </p>
        {fields.some((field) => NOT_IN_API.includes(field)) && (
          <p className="mt-1">
            Дату приёма и валюту оклада сервер пока не отдаёт: впишите их прямо в документ.
          </p>
        )}
        {isRequisitesError && (
          <p className="mt-1">Реквизиты организации не загрузились: проверьте связь с сервером.</p>
        )}
      </div>
    </details>
  );
};
