import { useId } from "react";
import { cn } from "@shared/lib";

interface IProps {
  label: string;
  type?: "text" | "date";
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  /** Поле участвует в ошибке; текст показывает то, у которого задан `error`. */
  isInvalid?: boolean;
  error?: string;
  className?: string;
}

/** Подписанное поле ввода: высота, рамка и скругление — как у списков antd рядом. */
export const FilterInput = ({
  label,
  type = "text",
  value,
  onChange,
  disabled,
  placeholder,
  isInvalid = false,
  error,
  className,
}: IProps) => {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={cn("min-w-0", className)}>
      <div className="mb-1 flex min-h-5 items-center">
        <label
          htmlFor={id}
          className="truncate text-xs font-medium text-slate-600 dark:text-slate-300"
        >
          {label}
        </label>
      </div>
      <input
        id={id}
        type={type}
        inputMode={type === "text" ? "decimal" : undefined}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        aria-invalid={isInvalid}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "block h-9 w-full min-w-0 rounded-xl border bg-white px-[11px] text-sm text-slate-800 outline-none transition-[border-color,box-shadow] placeholder:text-slate-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:bg-th-raised dark:text-slate-100 dark:[color-scheme:dark] dark:placeholder:text-slate-500 dark:disabled:bg-th-high/40 dark:disabled:text-slate-500",
          isInvalid
            ? "border-red-500 focus:ring-red-500/15 dark:border-red-400"
            : "border-zinc-300 focus:border-th-accent-500 focus:ring-th-accent-500/15 enabled:hover:border-th-accent-500 dark:border-th-high",
        )}
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
};
