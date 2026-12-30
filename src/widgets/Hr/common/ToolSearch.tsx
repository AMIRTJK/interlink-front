import { useRef, useState, type KeyboardEvent } from "react";
import { Search, X } from "lucide-react";
import { If, Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { TOOL_SURFACE_CLASS } from "../Employees/model";
import "../Employees/toolbar.css";

interface IProps {
  value: string;
  onChange: (v: string) => void;
  /** Что ищем — для экранного диктора: «Поиск сотрудников». */
  label: string;
}

/** Иконка поиска, раскрывающаяся в поле. С введённым запросом не сворачивается. */
export const ToolSearch = ({ value, onChange, label }: IProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const isExpanded = isOpen || value !== "";

  const handleOpen = () => {
    setIsOpen(true);
    inputRef.current?.focus();
  };

  const handleClear = () => {
    onChange("");
    setIsOpen(true);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Escape") return;
    if (value) onChange("");
    // Уход фокуса на кнопку сворачивает пустое поле через onBlur.
    else buttonRef.current?.focus();
  };

  return (
    <div
      className={cn(
        TOOL_SURFACE_CLASS,
        "employees-tool relative flex h-9 shrink-0 items-center",
        // Раскрытое поле не подпрыгивает под курсором, поэтому подъём только у кнопки.
        isExpanded ? "employees-tool--field" : "employees-tool--lift",
      )}
    >
      <Tooltip title={isExpanded ? "" : "Поиск"}>
        <button
          ref={buttonRef}
          type="button"
          // Иначе нажатие на лупу сначала увело бы фокус и свернуло пустое поле.
          onMouseDown={(e) => {
            if (isExpanded) e.preventDefault();
          }}
          onClick={handleOpen}
          aria-label="Поиск"
          aria-expanded={isExpanded}
          className="flex h-full w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-full outline-offset-2 outline-th-accent-500 focus-visible:outline-2"
        >
          <Search size={16} strokeWidth={1.75} aria-hidden />
        </button>
      </Tooltip>
      <If is={isExpanded}>
        <input
          ref={inputRef}
          // После F5 поле раскрыто запросом из адреса — фокус тогда не забираем.
          autoFocus={isOpen}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
          onKeyDown={handleKeyDown}
          placeholder="Поиск..."
          aria-label={label}
          className="h-full w-40 border-0 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none sm:w-52 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
        {/* Место под крестик занято всегда, чтобы ряд не дёргался при вводе. */}
        <span className="flex w-8 shrink-0 justify-center">
          <If is={value !== ""}>
            <button
              type="button"
              onClick={handleClear}
              className="cursor-pointer rounded-lg p-0.5 text-slate-400 outline-th-accent-500 transition-colors hover:bg-red-50 hover:text-red-500 focus-visible:outline-2 dark:hover:bg-red-950/30"
              aria-label="Очистить поиск"
            >
              <X size={14} />
            </button>
          </If>
        </span>
      </If>
    </div>
  );
};
