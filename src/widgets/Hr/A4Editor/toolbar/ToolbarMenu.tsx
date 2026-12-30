import { useRef, useState, type KeyboardEvent } from "react";
import { Popover } from "antd";
import { ChevronDown } from "lucide-react";
import { cn } from "@shared/lib";
import type { IMenuOption } from "../model";

interface IProps<T extends string> {
  label: string;
  /** Что под курсором; может не совпасть ни с одним пунктом. */
  value: string;
  /** Подпись значения, которого нет в списке. */
  fallback: string;
  options: readonly IMenuOption<T>[];
  onSelect: (value: T) => void;
  className?: string;
}

const STEP: Partial<Record<string, 1 | -1>> = { ArrowDown: 1, ArrowUp: -1 };

/** Выпадающий список панели. Свой, а не Select: тот забирает фокус и выделение с листа. */
export const ToolbarMenu = <T extends string>({
  label,
  value,
  fallback,
  options,
  onSelect,
  className,
}: IProps<T>) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const current = options.find((option) => option.value === value);

  const focusItem = (step: 1 | -1) => {
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>("button") ?? [])];
    const index = items.findIndex((item) => item === document.activeElement);
    const start = index < 0 && step < 0 ? 0 : index;
    items[(start + step + items.length) % items.length]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = STEP[event.key];
    if (step && isOpen) {
      event.preventDefault();
      focusItem(step);
    } else if (event.key === "Escape" && isOpen) {
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "Tab") {
      setIsOpen(false);
    }
  };

  return (
    <Popover
      open={isOpen}
      onOpenChange={setIsOpen}
      trigger="click"
      placement="bottomLeft"
      arrow={false}
      content={
        <div
          ref={menuRef}
          role="menu"
          tabIndex={-1}
          aria-label={label}
          onKeyDown={handleKeyDown}
          className="max-h-[50dvh] min-w-28 overflow-y-auto"
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="menuitemradio"
              aria-checked={option.value === value}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setIsOpen(false);
                onSelect(option.value);
              }}
              style={{ fontFamily: option.fontFamily }}
              className={cn(
                "block w-full cursor-pointer whitespace-nowrap rounded-xl px-3 py-1.5 text-left text-[13px] -outline-offset-2 outline-th-accent-500 transition-colors focus-visible:outline-2",
                option.value === value
                  ? "bg-th-accent-100 text-th-accent-700 dark:bg-th-accent-900/60 dark:text-th-accent-300"
                  : "text-slate-700 hover:bg-slate-500/10 dark:text-slate-200",
                option.className,
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      }
    >
      <button
        ref={triggerRef}
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onKeyDown={handleKeyDown}
        aria-label={`${label}: ${current?.label ?? fallback}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className={cn(
          "flex h-8 min-w-0 cursor-pointer items-center justify-between gap-1 rounded-full px-3 text-[13px] text-slate-700 outline-th-accent-500 transition-colors hover:bg-slate-500/10 focus-visible:outline-2 dark:text-slate-200",
          className,
        )}
      >
        <span className="truncate" style={{ fontFamily: current?.fontFamily }}>
          {current?.label ?? fallback}
        </span>
        <ChevronDown size={14} className="shrink-0 text-slate-500 dark:text-slate-400" aria-hidden />
      </button>
    </Popover>
  );
};
