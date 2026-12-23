export const ComposeHeader = () => (
  <header className="ui-glass bg-white border-b border-slate-200 px-6 py-4 z-10 flex-shrink-0 dark:bg-th-raised dark:border-th-high">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Создание письма
        </h1>
        <span className="px-2.5 py-0.5 bg-th-accent-50 text-th-accent-600 text-xs font-semibold rounded-full border border-th-accent-100 dark:bg-th-accent-900/35 dark:text-th-accent-400 dark:border-th-accent-800/50">
          Черновик
        </span>
      </div>
    </div>
  </header>
);
