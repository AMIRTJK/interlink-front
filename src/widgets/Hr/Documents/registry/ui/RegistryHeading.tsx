import { useRef } from "react";
import { X } from "lucide-react";
import { formatEmployeesCount, formatEmployeesPart } from "../lib";
import { REGISTRY_FILTERS, type TRegistryFilter } from "../model";

interface IProps {
  /** `null` — ещё загружается. */
  count: number | null;
  total: number;
  search: string;
  filter: TRegistryFilter;
  onClearSearch: () => void;
  onClearFilter: () => void;
  onReset: () => void;
}

const CHIP_CLASS =
  "inline-flex h-8 max-w-full items-center gap-1 rounded-full border border-th-accent-200 bg-th-accent-50 pl-3 pr-1 text-xs text-slate-600 dark:border-th-accent-800/60 dark:bg-th-accent-950/50 dark:text-slate-300";

/** Заголовок списка: сколько найдено и чем отобрано; отбор снимается здесь же. */
export const RegistryHeading = ({
  count,
  total,
  search,
  filter,
  onClearSearch,
  onClearFilter,
  onReset,
}: IProps) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const filterLabel = REGISTRY_FILTERS.find(({ value }) => value === filter)?.label ?? "";
  const chips = [
    { key: "search", title: "Поиск", value: search, onClear: onClearSearch },
    { key: "filter", title: "Фильтр", value: filter === "all" ? "" : filterLabel, onClear: onClearFilter },
  ].filter(({ value }) => value !== "");

  // Нажатая кнопка исчезнет вместе с отбором, и фокус упал бы в body.
  const handleClear = (onClear: () => void) => {
    headingRef.current?.focus({ preventScroll: true });
    onClear();
  };

  return (
    <div className="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-2">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-base font-semibold text-slate-800 outline-none dark:text-slate-100"
      >
        Сотрудники
      </h2>
      <p role="status" className="text-[13px] tabular-nums text-slate-500 dark:text-slate-400">
        {count !== null &&
          (chips.length > 0
            ? `Найдено ${formatEmployeesPart(count, total)}`
            : formatEmployeesCount(total))}
      </p>
      {chips.map(({ key, title, value, onClear }) => (
        <span key={key} className={CHIP_CLASS}>
          <span className="min-w-0 max-w-60 truncate">
            {title}: <b className="font-semibold text-slate-800 dark:text-slate-100">{value}</b>
          </span>
          <button
            type="button"
            onClick={() => handleClear(onClear)}
            aria-label={`Убрать: ${title} ${value}`}
            className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full text-slate-500 outline-th-accent-500 transition-colors hover:bg-th-accent-100 hover:text-th-accent-700 focus-visible:outline-2 dark:text-slate-400 dark:hover:bg-th-accent-900/60 dark:hover:text-th-accent-300"
          >
            <X size={13} aria-hidden />
          </button>
        </span>
      ))}
      {chips.length > 1 && (
        <button
          type="button"
          onClick={() => handleClear(onReset)}
          className="h-8 cursor-pointer rounded-full px-3 text-xs font-medium text-th-accent-700 outline-th-accent-500 transition-colors hover:bg-th-accent-50 focus-visible:outline-2 dark:text-th-accent-300 dark:hover:bg-th-accent-950/50"
        >
          Сбросить всё
        </button>
      )}
    </div>
  );
};
