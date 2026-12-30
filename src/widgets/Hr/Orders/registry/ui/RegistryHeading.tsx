import { useRef } from "react";
import { ConfigProvider, Select, type ThemeConfig } from "antd";
import { X } from "lucide-react";
import { cn } from "@shared/lib";
import { formatOrdersCount } from "../../lib";
import { ORDER_STATUS_META } from "../../ordersStore";
import { formatOrdersPart, hasFilters } from "../lib";
import { ALL, type IFilterOptions, type IOrderFilters } from "../model";
import { PeriodFilter } from "./PeriodFilter";
import { ACTIVE_PILL_CLASS, IDLE_PILL_CLASS, PILL_CLASS } from "./pillStyles";

interface IProps {
  /** `null` — ещё загружается или не загрузилось. */
  count: number | null;
  total: number;
  options: IFilterOptions;
  filters: IOrderFilters;
  search: string;
  onFilters: (patch: Partial<IOrderFilters>) => void;
  onClearSearch: () => void;
  onReset: () => void;
}

const SELECT_THEME: ThemeConfig = { components: { Select: { borderRadius: 16, fontSize: 12 } } };

const CHIP_CLASS =
  "inline-flex h-8 max-w-full items-center gap-1 rounded-full border border-th-accent-200 bg-th-accent-50 pl-3 pr-1 text-xs text-slate-600 dark:border-th-accent-800/60 dark:bg-th-accent-950/50 dark:text-slate-300";

/** Заголовок списка: быстрые фильтры, сколько найдено и чем отобрано. */
export const RegistryHeading = ({
  count,
  total,
  options,
  filters,
  search,
  onFilters,
  onClearSearch,
  onReset,
}: IProps) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { type, department, status } = filters;
  const isSelection = search !== "" || hasFilters(filters);
  // Вид и даты видны в самих быстрых фильтрах, остальное — чипами.
  const chips = [
    { key: "search", title: "Поиск", value: search, onClear: onClearSearch },
    {
      key: "department",
      title: "Подразделение",
      value: department === ALL ? "" : department,
      onClear: () => onFilters({ department: ALL }),
    },
    {
      key: "status",
      title: "Статус",
      value: status === ALL ? "" : ORDER_STATUS_META[status].label,
      onClear: () => onFilters({ status: ALL }),
    },
  ].filter(({ value }) => value !== "");

  // Нажатая кнопка исчезнет вместе с отбором, и фокус упал бы в body.
  const handleClear = (onClear: () => void) => {
    headingRef.current?.focus({ preventScroll: true });
    onClear();
  };

  return (
    <div className="flex min-h-8 flex-wrap items-center gap-2">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mr-1 text-base font-semibold text-slate-800 outline-none dark:text-slate-100"
      >
        Приказы
      </h2>
      <button
        type="button"
        onClick={onReset}
        aria-pressed={!isSelection}
        className={cn(PILL_CLASS, isSelection ? IDLE_PILL_CLASS : ACTIVE_PILL_CLASS)}
      >
        Все
      </button>
      <ConfigProvider theme={SELECT_THEME}>
        <Select
          aria-label="Вид приказа"
          value={type}
          options={[{ value: ALL, label: "Виды приказов · все" }, ...options.types]}
          onChange={(value) => onFilters({ type: value })}
          popupMatchSelectWidth={false}
          className="h-8 w-[210px] max-w-full"
        />
      </ConfigProvider>
      <PeriodFilter period={filters} onChange={onFilters} />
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
      {isSelection && (
        <button
          type="button"
          onClick={() => handleClear(onReset)}
          className="h-8 cursor-pointer rounded-full px-3 text-xs font-medium text-th-accent-700 outline-th-accent-500 transition-colors hover:bg-th-accent-50 focus-visible:outline-2 dark:text-th-accent-300 dark:hover:bg-th-accent-950/50"
        >
          Сбросить отбор
        </button>
      )}
      <p
        role="status"
        className="ml-auto text-[13px] tabular-nums text-slate-500 dark:text-slate-400"
      >
        {count !== null &&
          (isSelection
            ? `Найдено ${formatOrdersPart(count, total)}`
            : `${formatOrdersCount(total)} в реестре`)}
      </p>
    </div>
  );
};
