import { useId, useRef } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@shared/lib";
import {
  FIELD_CLASS,
  HINT_CLASS,
  LABEL_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "../../Settings/common";
import { ORDER_BATCH_MAX } from "../model";
import { EmployeeList } from "./EmployeeList";
import type { TEmployeePicker } from "./useEmployeePicker";

interface IProps {
  picker: TEmployeePicker;
  isLoading: boolean;
  isError: boolean;
  isDisabled: boolean;
  onRetry: () => void;
}

const SEARCH_MAX = 100;
const ACTION_CLASS = cn(SECONDARY_BUTTON_CLASS, "disabled:pointer-events-none disabled:opacity-50");

export const EmployeePicker = ({ picker, isLoading, isError, isDisabled, onRetry }: IProps) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { search, selected, isLimitReached, bulkRestCount } = picker;
  const selectedCount = selected.length;

  const handleSearch = (value: string) => {
    picker.setSearch(value);
    listRef.current?.scrollTo({ top: 0 });
  };

  const handleClear = () => {
    handleSearch("");
    inputRef.current?.focus();
  };

  return (
    <div role="group" aria-label="Сотрудники" className="min-w-0">
      <div className="mb-1 flex min-h-5 items-center justify-between gap-3">
        <label htmlFor={id} className={LABEL_CLASS}>
          Сотрудники
        </label>
        <span role="status" className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
          Выбрано: {selectedCount} из {ORDER_BATCH_MAX}
        </span>
      </div>

      <div className="relative">
        <Search
          size={15}
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
        />
        <input
          ref={inputRef}
          id={id}
          value={search}
          maxLength={SEARCH_MAX}
          disabled={isDisabled}
          autoComplete="off"
          onChange={(event) => handleSearch(event.target.value)}
          placeholder="Найти по ФИО, отделу или должности"
          className={cn(FIELD_CLASS, "h-9 pl-9 pr-10")}
        />
        {search && !isDisabled && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Очистить поиск"
            className="absolute right-1 top-1/2 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-slate-500 outline-th-accent-500 transition-colors hover:bg-slate-500/10 hover:text-slate-800 focus-visible:outline-2 dark:text-slate-400 dark:hover:text-slate-100"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div
        ref={listRef}
        className="ui-glass-soft mt-2 h-[210px] overflow-y-auto rounded-2xl border border-zinc-200 bg-white/60 p-1.5 dark:border-th-high dark:bg-th-base/40"
      >
        <EmployeeList
          picker={picker}
          isLoading={isLoading}
          isError={isError}
          isDisabled={isDisabled}
          onRetry={onRetry}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isDisabled || isLimitReached || bulkRestCount === 0}
          onClick={picker.selectFound}
          className={ACTION_CLASS}
        >
          Выбрать найденных ({picker.bulkCount})
        </button>
        <button
          type="button"
          disabled={isDisabled || selectedCount === 0}
          onClick={picker.clear}
          className={ACTION_CLASS}
        >
          Снять выбор
        </button>
        {selectedCount > 0 && (
          <button
            type="button"
            disabled={isDisabled}
            aria-pressed={picker.isSelectedOnly}
            onClick={picker.toggleSelectedOnly}
            className={cn(
              ACTION_CLASS,
              picker.isSelectedOnly &&
                "border-th-accent-500/60 bg-th-accent-100 text-th-accent-700 dark:border-th-accent-500/60 dark:bg-th-accent-900/50 dark:text-th-accent-300",
            )}
          >
            Только выбранные
          </button>
        )}
      </div>

      {isLimitReached && (
        <p
          role="status"
          className="mt-2 text-xs font-medium leading-5 text-amber-800 dark:text-amber-300"
        >
          Выбрано {ORDER_BATCH_MAX} — больше за один раз нельзя.
          {bulkRestCount > 0 && ` Не вошло найденных: ${bulkRestCount}.`} Создайте эти приказы, а
          для остальных откройте окно ещё раз.
        </p>
      )}
      {selectedCount > 1 && (
        <p className={cn(HINT_CLASS, "mt-2")}>
          Групповой приказ: каждому из {selectedCount} сотрудников будет создан отдельный приказ со
          своим номером, текстом и статусом.
        </p>
      )}
    </div>
  );
};
