import type { ReactNode } from "react";
import { LayoutGrid, List, Plus, Search } from "lucide-react";
import { cn } from "@shared/lib";
import {
  CARD_CLASS,
  FIELD_CLASS,
  PRIMARY_BUTTON_CLASS,
  Segmented,
  type ISegment,
} from "../../common";
import type { IBlanksListState, TBlankKindFilter, TBlanksView } from "../lib";
import { BLANK_KIND_LABELS, BLANK_KINDS, BLANK_NAME_MAX, type IBlank } from "../model";

interface IProps {
  blanks: IBlank[];
  state: IBlanksListState;
  onChange: (patch: Partial<IBlanksListState>) => void;
  onCreate: () => void;
}

const KIND_FILTERS: { value: TBlankKindFilter; label: string }[] = [
  { value: "all", label: "Все" },
  ...BLANK_KINDS.map((value) => ({ value, label: BLANK_KIND_LABELS[value] })),
];

const VIEW_SEGMENTS: ISegment<TBlanksView>[] = [
  { value: "cards", label: "Карточки", icon: <LayoutGrid size={14} aria-hidden /> },
  { value: "registry", label: "Реестр", icon: <List size={14} aria-hidden /> },
];

const Counter = ({ label, children }: { label: string; children: ReactNode }) => (
  <span className="whitespace-nowrap">
    {label}: <b className="font-semibold text-slate-800 dark:text-slate-100">{children}</b>
  </span>
);

export const BlanksToolbar = ({ blanks, state, onChange, onCreate }: IProps) => (
  <div className={cn(CARD_CLASS, "flex flex-wrap items-center gap-x-3 gap-y-2.5 p-3")}>
    <div className="relative w-full sm:w-64">
      <Search
        size={15}
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
      />
      <input
        type="search"
        value={state.search}
        onChange={(e) => onChange({ search: e.target.value })}
        maxLength={BLANK_NAME_MAX}
        placeholder="Поиск по названию..."
        aria-label="Поиск по названию"
        className={cn(FIELD_CLASS, "h-9 pl-9!")}
      />
    </div>

    <div role="group" aria-label="Вид бланка" className="flex flex-wrap gap-1.5">
      {KIND_FILTERS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange({ kind: value })}
          aria-pressed={state.kind === value}
          className={cn(
            "h-8 cursor-pointer whitespace-nowrap rounded-full border px-3 text-[13px] outline-offset-2 outline-th-accent-500 transition-colors focus-visible:outline-2",
            state.kind === value
              ? "border-th-accent-600 bg-th-accent-600 font-semibold text-white"
              : "border-zinc-200 bg-slate-500/5 text-slate-600 hover:border-th-accent-500/50 hover:text-th-accent-700 dark:border-th-high dark:text-slate-300 dark:hover:text-th-accent-400",
          )}
        >
          {label}
        </button>
      ))}
    </div>

    <p className="flex flex-wrap gap-x-3 text-xs text-slate-500 dark:text-slate-400">
      <Counter label="Всего">{blanks.length}</Counter>
      <Counter label="Активных">{blanks.filter((blank) => blank.isActive).length}</Counter>
      <Counter label="В шаблонах">0</Counter>
    </p>

    <div className="flex flex-wrap items-center gap-2.5 sm:ml-auto">
      <Segmented
        label="Вид списка"
        isLabelHidden
        value={state.view}
        segments={VIEW_SEGMENTS}
        onChange={(view) => onChange({ view })}
      />
      <button type="button" onClick={onCreate} className={PRIMARY_BUTTON_CLASS}>
        <Plus size={15} aria-hidden />
        Создать бланк
      </button>
    </div>
  </div>
);
