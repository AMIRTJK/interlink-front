import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Popover } from "antd";
import { SlidersHorizontal } from "lucide-react";
import { cn } from "@shared/lib";
import { ToolButton } from "../../../common/ToolButton";
import { countRows, formatEmployeesPart } from "../lib";
import { type IFoundRow, REGISTRY_FILTERS, type TRegistryFilter } from "../model";

export interface IDocumentsFilterProps {
  /** Найденные поиском: по ним считается число у каждого варианта. */
  foundRows: IFoundRow[];
  total: number;
  filter: TRegistryFilter;
  onFilter: (filter: TRegistryFilter) => void;
}

const FOCUS_STEP: Partial<Record<string, (index: number, count: number) => number>> = {
  ArrowDown: (index, count) => (index + 1) % count,
  ArrowUp: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (_index, count) => count - 1,
};

/** Кнопка фильтра с выпадающим списком вариантов. */
export const DocumentsFilter = ({ foundRows, total, filter, onFilter }: IDocumentsFilterProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  const handleClose = () => {
    setIsOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  const handleSelect = (value: TRegistryFilter) => {
    onFilter(value);
    handleClose();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Список лежит порталом в конце страницы: Tab продолжаем от кнопки, а не оттуда.
    if (event.key === "Escape" || event.key === "Tab") {
      handleClose();
      return;
    }
    const step = FOCUS_STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    const current = items.findIndex((item) => item === document.activeElement);
    items[step(current, items.length)]?.focus();
  };

  return (
    <Popover
      open={isOpen}
      onOpenChange={setIsOpen}
      afterOpenChange={(open) => {
        if (!open) return;
        menuRef.current
          ?.querySelector<HTMLElement>('[aria-checked="true"]')
          ?.focus({ preventScroll: true });
      }}
      trigger="click"
      placement="bottom"
      arrow={false}
      content={
        <div className="w-[min(232px,calc(100vw-4rem))]">
          <p id={titleId} className="px-2 pb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
            Фильтры документов
          </p>
          <div
            ref={menuRef}
            role="menu"
            aria-labelledby={titleId}
            onKeyDown={handleKeyDown}
            className="max-h-[60dvh] space-y-0.5 overflow-y-auto"
          >
            {REGISTRY_FILTERS.map(({ value, label }) => {
              const isActive = value === filter;
              return (
                <button
                  key={value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => handleSelect(value)}
                  className={cn(
                    "flex h-9 w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 text-left text-[13px] -outline-offset-2 outline-th-accent-500 transition-colors focus-visible:outline-2",
                    isActive
                      ? "bg-th-accent-100 font-medium text-th-accent-700 dark:bg-th-accent-900/60 dark:text-th-accent-300"
                      : "text-slate-700 hover:bg-slate-500/10 dark:text-slate-200",
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">{label}</span>
                  <span
                    className={cn(
                      "shrink-0 text-xs tabular-nums",
                      !isActive && "text-slate-500 dark:text-slate-400",
                    )}
                  >
                    {countRows(foundRows, value)}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 border-t border-zinc-200 px-2 pt-2 text-xs text-slate-500 dark:border-th-high dark:text-slate-400">
            {formatEmployeesPart(countRows(foundRows, filter), total)}
          </p>
        </div>
      }
    >
      <span className="flex shrink-0">
        <ToolButton
          ref={triggerRef}
          label="Фильтр"
          icon={SlidersHorizontal}
          isMarked={filter !== "all"}
          isExpanded={isOpen}
        />
      </span>
    </Popover>
  );
};
