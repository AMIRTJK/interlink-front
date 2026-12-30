import { useId, useState } from "react";
import type { LucideIcon } from "lucide-react";
import type { IEmployee } from "../model";
import { AttentionRow } from "./AttentionRow";
import { FULL_LIST_LIMIT, type IAttentionItem, LIST_STEP } from "./model";

interface IProps {
  title: string;
  Icon: LucideIcon;
  items: IAttentionItem[];
  onOpenEmployee: (employee: IEmployee) => void;
}

/** Раздел панели; очень длинный список раскрывается порциями. */
export const AttentionList = ({ title, Icon, items, onOpenEmployee }: IProps) => {
  const titleId = useId();
  const [limit, setLimit] = useState(LIST_STEP);
  const visible = items.length > FULL_LIST_LIMIT ? items.slice(0, limit) : items;
  const restCount = items.length - visible.length;

  return (
    <section aria-labelledby={titleId}>
      <h3
        id={titleId}
        className="flex items-center gap-2 px-2 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
      >
        <Icon size={14} className="shrink-0" aria-hidden />
        {title}
      </h3>
      <ul className="mt-2 space-y-1">
        {visible.map((item) => (
          <li key={item.key}>
            <AttentionRow item={item} onOpen={() => onOpenEmployee(item.employee)} />
          </li>
        ))}
      </ul>
      {restCount > 0 && (
        <button
          type="button"
          onClick={() => setLimit((current) => current + LIST_STEP)}
          className="mt-2 h-9 w-full cursor-pointer rounded-xl border border-zinc-200 text-xs font-medium text-th-accent-700 outline-th-accent-500 transition-colors hover:border-th-accent-400 hover:bg-slate-500/5 focus-visible:outline-2 dark:border-th-high dark:text-th-accent-300"
        >
          Показать ещё {Math.min(LIST_STEP, restCount)} из {restCount}
        </button>
      )}
    </section>
  );
};
