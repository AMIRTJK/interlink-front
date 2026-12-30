import { cn } from "@shared/lib";
import { type IAttentionItem, KIND_META, type TUrgency } from "./model";

interface IProps {
  item: IAttentionItem;
  onOpen: () => void;
}

const URGENCY_CLASS: Record<TUrgency, { icon: string; text: string }> = {
  overdue: {
    icon: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
    text: "font-semibold text-rose-700 dark:text-rose-300",
  },
  today: {
    icon: "bg-th-accent-600 text-white",
    text: "font-semibold text-th-accent-700 dark:text-th-accent-300",
  },
  soon: {
    icon: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    text: "font-medium text-amber-800 dark:text-amber-300",
  },
  normal: {
    icon: "bg-th-accent-100 text-th-accent-700 dark:bg-th-accent-900/60 dark:text-th-accent-300",
    text: "text-slate-600 dark:text-slate-400",
  },
};

/** Строка панели: вид события, сотрудник, срок. Нажатие открывает сотрудника. */
export const AttentionRow = ({ item, onOpen }: IProps) => {
  const { kind, employee, description, date, urgency } = item;
  const { label, Icon } = KIND_META[kind];
  const { icon, text } = URGENCY_CLASS[urgency];
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full cursor-pointer items-start gap-3 rounded-xl px-2 py-2.5 text-left -outline-offset-2 outline-th-accent-500 transition-colors hover:bg-slate-500/8 focus-visible:outline-2"
    >
      <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-full", icon)}>
        <Icon size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 break-words text-[13px] font-medium leading-5 text-slate-800 dark:text-slate-100">
          {label} · {employee.fullName}
        </span>
        <span className={cn("mt-0.5 block text-xs leading-4", text)}>{description}</span>
      </span>
      {date && <span className={cn("shrink-0 text-xs leading-5 tabular-nums", text)}>{date}</span>}
    </button>
  );
};
