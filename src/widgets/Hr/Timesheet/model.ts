export const MONTH_NAMES = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
] as const;

export type TSheetStatus = "draft" | "submitted" | "approved";
export type TSheetMode = "units" | "single";
export type TPeriodState = "collecting" | "ready" | "approval" | "closed";

/** Статусы и поля записи повторяют ответ GET /hr/timesheet. */
export type TEntryStatus =
  | "present"
  | "remote"
  | "vacation"
  | "business_trip"
  | "sick"
  | "absent"
  | "day_off";

export interface ITimesheetEntry {
  work_date: string;
  status: TEntryStatus;
  planned_minutes: number;
  worked_minutes: number;
  check_in_time?: string | null;
  check_out_time?: string | null;
  note?: string | null;
}

/** Дни без отметки сервер тоже присылает — со статусом empty. */
export type TResponseEntry =
  | ITimesheetEntry
  | (Omit<ITimesheetEntry, "status"> & { status: "empty" });

export interface IUserEntry extends ITimesheetEntry {
  user_id: number;
}

export interface ITimesheetItem {
  employee: {
    id: number;
    full_name: string;
    position?: string | null;
    departments?: { id: number; name: string }[];
  };
  entries?: TResponseEntry[];
}

export interface ITimesheet {
  id: string;
  kind: "unit" | "summary";
  title: string;
  /** null — статуса нет в API. */
  status: TSheetStatus | null;
  year: number;
  month: number;
  mode: TSheetMode;
  employees: number;
  workedDays: number;
  workedHours: number;
  stepsTotal: number;
  stepsSigned: number;
  compilerName: string;
}

export interface ITimesheetRow {
  id: string;
  sheetId: string;
  employeeId: number;
  fullName: string;
  position: string;
  section: string;
  /** Записи сервера по дате. */
  entries: ReadonlyMap<string, ITimesheetEntry>;
  /** Отметка на каждый день месяца: часы, буквенный код или пусто. */
  marks: string[];
  hours: number[];
}

export interface ISignature {
  id: string;
  sheetId: string;
  stepNo: number;
  roleTitle: string;
  signerName: string;
  signedAt: string | null;
}

export interface ISheetEvent {
  id: string;
  sheetId: string;
  title: string;
  note: string;
  actor: string;
  createdAt: string;
}

const NEUTRAL_BADGE =
  "border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-th-higher dark:bg-th-high dark:text-slate-300";
const WARNING_BADGE =
  "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-900/30 dark:text-amber-400";
const SUCCESS_BADGE =
  "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-900/30 dark:text-emerald-400";

export const SHEET_STATUS_META: Record<TSheetStatus, { label: string; badge: string }> = {
  draft: { label: "Черновик", badge: NEUTRAL_BADGE },
  submitted: { label: "На подтверждении", badge: WARNING_BADGE },
  approved: { label: "Подписано", badge: SUCCESS_BADGE },
};

export const PERIOD_STATE_META: Record<TPeriodState, { label: string; badge: string }> = {
  collecting: { label: "Сбор табелей", badge: NEUTRAL_BADGE },
  ready: {
    label: "Готов к сведению",
    badge:
      "border-th-accent-500/30 bg-th-accent-500/10 text-th-accent-700 dark:text-th-accent-400",
  },
  approval: { label: "На утверждении", badge: WARNING_BADGE },
  closed: { label: "Закрыт", badge: SUCCESS_BADGE },
};

export const PERIOD_STATES = Object.keys(PERIOD_STATE_META) as TPeriodState[];

export const NO_API_LABEL = "в API нет";
export const SUMMARY_ID = "summary";
export const NO_DEPARTMENT_NAME = "Без подразделения";

/** Буквенные отметки табеля; число — часы, отработанные за день. status null — отметки нет в API. */
export const MARK_CODES: readonly {
  code: string;
  label: string;
  status: TEntryStatus | null;
  tone: string;
}[] = [
  { code: "И", label: "выходной день", status: "day_off", tone: "bg-emerald-100 dark:bg-emerald-900/40" },
  { code: "РМ", label: "трудовой отпуск", status: "vacation", tone: "bg-yellow-100 dark:bg-yellow-900/40" },
  {
    code: "ВК",
    label: "листок нетрудоспособности",
    status: "sick",
    tone: "bg-violet-100 dark:bg-violet-900/40",
  },
  {
    code: "К",
    label: "служебная командировка",
    status: "business_trip",
    tone: "bg-sky-100 dark:bg-sky-900/40",
  },
  { code: "УД", label: "удалённая работа", status: "remote", tone: "bg-teal-100 dark:bg-teal-900/40" },
  { code: "Н", label: "отсутствие", status: "absent", tone: "bg-red-200 dark:bg-red-900/50" },
  {
    code: "РТ",
    label: "учебный отпуск (оплачиваемые часы за рабочий день)",
    status: null,
    tone: "bg-cyan-100 dark:bg-cyan-900/40",
  },
  {
    code: "РБ",
    label: "отпуск без сохранения оплаты",
    status: null,
    tone: "bg-orange-100 dark:bg-orange-900/40",
  },
  { code: "МТ", label: "медицинская справка", status: null, tone: "bg-rose-100 dark:bg-rose-900/40" },
];

export const SAVED_MARK_CODES = MARK_CODES.filter((item) => item.status !== null);

export const REST_MARK = "И";
export const TRIP_MARK = "К";
export const REMOTE_MARK = "УД";
export const HOUR_PRESETS = ["8", "7", "4"] as const;

export const REGISTRY_VIEWS = ["list", "cards"] as const;
export type TRegistryView = (typeof REGISTRY_VIEWS)[number];

export const UNKNOWN_VALUE = "—";
