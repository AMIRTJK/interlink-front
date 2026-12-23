import { IEmployeesFilters } from "./model";

interface IProps {
  draft: IEmployeesFilters;
  setDraft: (f: IEmployeesFilters) => void;
  departments: { id: number; name: string }[];
  onApply: () => void;
  onReset: () => void;
}

const STATUS_OPTS = [
  { v: "all", l: "Все" },
  { v: "active", l: "Активен" },
  { v: "vacation", l: "В отпуске" },
  { v: "business_trip", l: "В командировке" },
];

const chipCls = (active: boolean) =>
  `px-2.5 py-1 rounded-lg text-xs border transition-colors ${
    active
      ? "bg-th-accent-50 border-th-accent-300 text-th-accent-600 dark:bg-th-accent-900/35 dark:text-th-accent-400"
      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-th-raised dark:border-th-high dark:text-slate-300 dark:hover:bg-th-high"
  }`;

export const EmployeesFilter = ({ draft, setDraft, departments, onApply, onReset }: IProps) => {
  return (
    <div className="absolute left-1/2 top-full z-30 mt-2 max-h-[70dvh] w-72 max-w-full -translate-x-1/2 overflow-y-auto lg:max-w-none ui-glass-overlay bg-white rounded-2xl shadow-xl border border-slate-100 p-4 dark:bg-th-raised dark:border-th-high">
      <p className="text-sm font-bold text-slate-800 mb-3 dark:text-slate-100">Фильтры</p>

      <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">Статус</p>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {STATUS_OPTS.map((o) => (
          <button
            key={o.v}
            onClick={() => setDraft({ ...draft, status: o.v })}
            className={chipCls(draft.status === o.v)}
          >
            {o.l}
          </button>
        ))}
      </div>

      <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">Отдел</p>
      <div className="flex flex-wrap gap-1.5 mb-3">
        <button
          onClick={() => setDraft({ ...draft, department: "all" })}
          className={chipCls(draft.department === "all")}
        >
          Все отделы
        </button>
        {departments.map((d) => (
          <button
            key={d.id}
            onClick={() => setDraft({ ...draft, department: String(d.id) })}
            className={chipCls(draft.department === String(d.id))}
          >
            {d.name}
          </button>
        ))}
      </div>

      <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">
        Диапазон оклада (₽)
      </p>
      <div className="flex items-center gap-2 mb-4">
        <input
          value={draft.salaryMin}
          onChange={(e) => setDraft({ ...draft, salaryMin: e.target.value })}
          type="number"
          placeholder="От"
          className="w-full px-2 py-1.5 text-sm rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-th-accent-400 dark:border-th-high dark:bg-th-base dark:text-slate-100 dark:[color-scheme:dark]"
        />
        <span className="text-slate-400">—</span>
        <input
          value={draft.salaryMax}
          onChange={(e) => setDraft({ ...draft, salaryMax: e.target.value })}
          type="number"
          placeholder="До"
          className="w-full px-2 py-1.5 text-sm rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-th-accent-400 dark:border-th-high dark:bg-th-base dark:text-slate-100 dark:[color-scheme:dark]"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onReset}
          className="flex-1 px-3 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 dark:text-slate-300 dark:bg-th-raised dark:border-th-high dark:hover:bg-th-high"
        >
          Сбросить
        </button>
        <button
          onClick={onApply}
          className="flex-1 px-3 py-2 text-sm font-semibold text-white bg-th-accent-600 rounded-xl hover:bg-th-accent-700"
        >
          Применить
        </button>
      </div>
    </div>
  );
};
