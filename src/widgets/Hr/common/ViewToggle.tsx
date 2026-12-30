import type { LucideIcon } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { TOOL_SURFACE_CLASS } from "../Employees/model";
import "../Employees/toolbar.css";

export interface IViewOption<T extends string> {
  key: T;
  label: string;
  icon: LucideIcon;
}

interface IProps<T extends string> {
  value: T;
  options: readonly IViewOption<T>[];
  onChange: (value: T) => void;
}

/** Переключатель вида списка: таблица или карточки. */
export const ViewToggle = <T extends string>({ value, options, onChange }: IProps<T>) => (
  <div
    role="group"
    aria-label="Вид списка"
    className={cn(TOOL_SURFACE_CLASS, "flex h-9 shrink-0 items-center gap-0.5 px-1")}
  >
    {options.map(({ key, label, icon: Icon }) => (
      <Tooltip key={key} title={label}>
        <button
          type="button"
          onClick={() => onChange(key)}
          aria-label={label}
          aria-pressed={value === key}
          className={cn(
            "employees-tool-view flex size-7 cursor-pointer items-center justify-center rounded-full outline-th-accent-500 focus-visible:outline-2",
            value === key &&
              "bg-th-accent-50 text-th-accent-600 dark:bg-th-accent-950/60 dark:text-th-accent-400",
          )}
        >
          <Icon size={16} strokeWidth={1.75} aria-hidden />
        </button>
      </Tooltip>
    ))}
  </div>
);
