export const EMPLOYEE_TABS = [
  { key: "info", label: "Общая информация" },
  { key: "documents", label: "Документы" },
  { key: "orders", label: "Приказы" },
  { key: "timesheet", label: "Табель" },
  { key: "history", label: "История" },
] as const;

export type TEmployeeTab = (typeof EMPLOYEE_TABS)[number]["key"];

export const EMPLOYEE_TAB_KEYS = EMPLOYEE_TABS.map((tab) => tab.key);

export const DEFAULT_EMPLOYEE_TAB: TEmployeeTab = "info";

export const TAB_URL_DEFAULTS = { tab: DEFAULT_EMPLOYEE_TAB as string };

export const TAB_ID_PREFIX = "employee-tab-";
export const TAB_PANEL_ID = "employee-tab-panel";

/** Самостоятельная панель страницы (эталон — карточки профиля). */
export const PANEL_CLASS =
  "ui-glass rounded-3xl border border-zinc-200 bg-white/40 dark:border-th-high/50 dark:bg-th-raised/90";
