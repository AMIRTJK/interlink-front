interface IProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  executorName?: string;
}

/** Выбор, создавать ли исполнителю задачу в модуле «Задачи» вместе с поручением. */
export const CreateTaskToggle = ({ checked, onChange, executorName }: IProps) => (
  <label className="mx-5 mb-4 flex items-start gap-3 rounded-xl border border-slate-200 dark:border-th-high/50 bg-slate-50 dark:bg-th-high/30 px-3.5 py-3 cursor-pointer select-none">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="mt-0.5 h-4 w-4 flex-shrink-0 accent-th-accent-600 cursor-pointer"
    />
    <span className="flex flex-col gap-0.5 text-left">
      <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
        Создать задачу для исполнителя
      </span>
      <span className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
        {checked
          ? `Поручение придёт ${executorName ? `пользователю ${executorName}` : "исполнителю"} как задача в модуль «Задачи».`
          : "Задача в модуле «Задачи» создана не будет — только поручение по письму."}
      </span>
    </span>
  </label>
);
