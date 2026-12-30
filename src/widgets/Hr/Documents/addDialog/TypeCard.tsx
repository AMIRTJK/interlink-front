import { useId, type ReactNode } from "react";
import { Check, FileText, Paperclip } from "lucide-react";
import { cn } from "@shared/lib";
import { categoryLabel, type IDocumentType } from "../catalog";

interface IProps {
  type: IDocumentType;
  isSelected: boolean;
  /** У сотрудника уже есть действующий документ этого вида. */
  isPresent: boolean;
  isDisabled: boolean;
  onToggle: () => void;
}

const NEUTRAL_CHIP = "bg-slate-500/10 text-slate-600 dark:text-slate-300";

const Chip = ({ className = NEUTRAL_CHIP, children }: { className?: string; children: ReactNode }) => (
  <span
    className={cn(
      "inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
      className,
    )}
  >
    {children}
  </span>
);

/** Вид документа: вся карточка — подпись настоящего чекбокса. */
export const TypeCard = ({ type, isSelected, isPresent, isDisabled, onToggle }: IProps) => {
  const id = useId();
  const isSheet = type.format === "a4";
  const FormatIcon = isSheet ? FileText : Paperclip;
  return (
    <label
      className={cn(
        "relative flex min-w-0 flex-col rounded-2xl border p-4 outline-offset-2 outline-th-accent-500 transition-colors has-focus-visible:outline-2",
        isSelected
          ? "border-th-accent-500 bg-th-accent-50/80 dark:bg-th-accent-900/30"
          : "ui-glass-soft border-zinc-200 bg-white dark:border-th-high dark:bg-th-raised",
        isDisabled
          ? "cursor-default"
          : "cursor-pointer hover:border-th-accent-500/60 hover:shadow-sm",
        isDisabled && !isSelected && "opacity-55",
      )}
    >
      <input
        type="checkbox"
        checked={isSelected}
        disabled={isDisabled}
        onChange={onToggle}
        aria-labelledby={`${id}-name`}
        aria-describedby={`${id}-description ${id}-chips`}
        className="sr-only"
      />
      <span className="flex items-start justify-between gap-3">
        <span
          aria-hidden
          className="grid size-9 place-items-center rounded-xl bg-th-accent-100/70 text-th-accent-700 dark:bg-th-accent-900/50 dark:text-th-accent-300"
        >
          <FormatIcon size={16} />
        </span>
        <span
          aria-hidden
          className={cn(
            "grid size-5 place-items-center rounded-full border transition-colors",
            isSelected
              ? "border-th-accent-600 bg-th-accent-600 text-white"
              : "border-zinc-300 dark:border-th-higher",
          )}
        >
          {isSelected && <Check size={12} strokeWidth={3} />}
        </span>
      </span>
      <span
        id={`${id}-name`}
        className="mt-3 text-sm font-semibold leading-5 text-slate-900 [overflow-wrap:anywhere] dark:text-slate-100"
      >
        {type.name}
      </span>
      <span
        id={`${id}-description`}
        className="mt-1 text-xs leading-[18px] text-slate-500 dark:text-slate-400"
      >
        {type.description}
      </span>
      <span id={`${id}-chips`} className="mt-auto flex flex-wrap gap-1.5 pt-3">
        <Chip>{categoryLabel(type.categoryId)}</Chip>
        <Chip>
          <FormatIcon size={11} aria-hidden />
          {isSheet ? "Лист A4" : "Файлы"}
        </Chip>
        {type.isRequired && (
          <Chip className="bg-amber-100 text-amber-800 dark:bg-amber-900/35 dark:text-amber-300">
            Обязательный
          </Chip>
        )}
        {isPresent && (
          <Chip className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/35 dark:text-emerald-300">
            <Check size={11} aria-hidden />
            Уже есть
          </Chip>
        )}
      </span>
    </label>
  );
};
