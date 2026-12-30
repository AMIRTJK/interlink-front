import type { IAdminUser } from "@entities/hr";
import { _axios, ApiRoutes } from "@shared/api";
import { getEnvVar } from "@shared/config";
import { copyText } from "../common/copyText";

export const resolvePhotoUrl = (path?: string | null): string => {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("data:")) {
    return path;
  }
  const apiHost = getEnvVar("VITE_API_URL") || "";
  const host = apiHost.endsWith("/") ? apiHost.slice(0, -1) : apiHost;
  // Файлы хранятся на публичном диске Laravel и отдаются под /storage/.
  // photo_path приходит относительным (напр. "user-photos/1/xxx.jfif").
  let p = path.replace(/^\/+/, "");
  if (!p.startsWith("storage/")) p = `storage/${p}`;
  return `${host}/${p}`;
};

export const PAGE_SIZE = 10;

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

export interface IEmployee {
  raw: IAdminUser;
  id: number;
  fullName: string;
  nameMain: string;
  middleName: string;
  position: string;
  department: string;
  departmentId: number | null;
  organization: string;
  organizationId: number | null;
  status: string;
  email: string;
  phone: string;
  salary: number | null;
  /** Пусто, пока API не отдаёт валюту. */
  salaryCurrency: string;
  photo?: string | null;
  corporateEmail: string;
  personalEmail: string;
  personalPhone: string;
  corporatePhone: string;
  birthDate: string;
  /** Пусто, пока API не отдаёт дату приёма. */
  hireDate: string;
  gender: string;
  supervisorName: string;
}

export const STATUS_META: Record<
  string,
  { label: string; dot: string; chip: string }
> = {
  active: { label: "Активен", dot: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/35 dark:text-emerald-400" },
  vacation: { label: "В отпуске", dot: "bg-rose-500", chip: "bg-rose-50 text-rose-600 dark:bg-rose-900/35 dark:text-rose-400" },
  business_trip: { label: "В командировке", dot: "bg-amber-500", chip: "bg-amber-50 text-amber-600 dark:bg-amber-900/35 dark:text-amber-400" },
  remote: { label: "Удалённо", dot: "bg-sky-500", chip: "bg-sky-50 text-sky-700 dark:bg-sky-900/35 dark:text-sky-300" },
  probation: { label: "Испытательный срок", dot: "bg-violet-500", chip: "bg-violet-50 text-violet-700 dark:bg-violet-900/35 dark:text-violet-300" },
};

export const CURRENCY_SYMBOLS: Record<string, string> = { RUB: "₽", TJS: "смн", USD: "$" };
/** Валюта окладов, у которых она не указана: так портал показывал их всегда. */
export const DEFAULT_CURRENCY = "RUB";

/** Ставит портал: в `STATUS_META` его нет, потому что выбрать его вручную нельзя. */
export const ARCHIVED_STATUS = "archived";
const ARCHIVED_META = {
  label: "В архиве",
  dot: "bg-slate-400",
  chip: "bg-slate-100 text-slate-600 dark:bg-th-high dark:text-slate-300",
};

export const statusMeta = (s: string) =>
  (s === ARCHIVED_STATUS ? ARCHIVED_META : STATUS_META[s]) || { label: s || "—", dot: "bg-slate-400", chip: "bg-slate-100 text-slate-500 dark:bg-th-high dark:text-slate-400" };

export const money = (n: number | null, currency = "") =>
  n == null
    ? "—"
    : `${CURRENCY_SYMBOLS[currency || DEFAULT_CURRENCY] ?? currency} ${n.toLocaleString("ru-RU")}`;

const parseSalary = (val: unknown): number | null => {
  if (val == null) return null;
  if (typeof val === "number") return val;
  const parsed = Number(val);
  return isNaN(parsed) ? null : parsed;
};

const buildFullName = (u: IAdminUser): string =>
  u.full_name ||
  [u.last_name, u.first_name, u.middle_name].filter(Boolean).join(" ") ||
  "Без имени";

// Основная строка имени (Фамилия Имя) — без отчества
const buildNameMain = (u: IAdminUser): string => {
  const main = [u.last_name, u.first_name].filter(Boolean).join(" ");
  if (main) return main;
  return buildFullName(u);
};

const buildSupervisorName = (u: IAdminUser): string => {
  if (!u.supervisor) return "—";
  const s = u.supervisor;
  return [s.last_name, s.first_name, s.middle_name].filter(Boolean).join(" ") || "—";
};

export const normalizeUsers = (raw: IAdminUser[]): IEmployee[] =>
  (Array.isArray(raw) ? raw : []).map((u) => ({
    raw: u,
    id: u.id,
    fullName: buildFullName(u),
    nameMain: buildNameMain(u),
    middleName: u.middle_name || "",
    position: u.position || "—",
    department: u.departments?.[0]?.name || u.department?.name || "—",
    departmentId: u.departments?.[0]?.id || u.department?.id || null,
    organization: u.organization?.name || "—",
    organizationId: u.organization?.id ?? u.organization_id ?? null,
    status: u.hr_status || u.status || "",
    email: u.corporate_email || u.email || "",
    phone: u.corporate_phone || u.phone || "",
    salary: parseSalary(u.salary),
    salaryCurrency: u.salary_currency || "",
    photo: u.photo_url || resolvePhotoUrl(u.photo_path),
    corporateEmail: u.corporate_email || "",
    personalEmail: u.personal_email || "",
    personalPhone: u.personal_phone || "",
    corporatePhone: u.corporate_phone || "",
    birthDate: u.birth_date || "",
    hireDate: u.hire_date || "",
    gender: u.gender || "",
    supervisorName: buildSupervisorName(u),
  }));

export type TEmployeesView = "table" | "cards";

export const EMPLOYEES_VIEW_STORAGE_KEY = "employees_view_mode";

/** Общая поверхность кнопок и полей панели инструментов. */
export const TOOL_SURFACE_CLASS =
  "ui-glass-soft rounded-full border border-zinc-200 bg-white text-slate-500 shadow-xs dark:border-th-high dark:bg-th-raised dark:text-slate-300";

export const formatLoginForCopy = (login?: string | null): string => {
  if (!login) return "";
  return login.replace(/^\+?992\s*-?\s*/, "").trim();
};

export const copyLogin = (login?: string | null, e?: React.MouseEvent) => {
  if (e) {
    e.stopPropagation();
  }
  const textToCopy = formatLoginForCopy(login);
  if (!textToCopy) return;

  void copyText(textToCopy, "Логин скопирован");
};

export const exportUsersExcel = async (params?: Record<string, unknown>) => {
  const res = await _axios(ApiRoutes.EXPORT_USERS_EXCEL, {
    method: "GET",
    responseType: "blob",
    params,
  });
  const blob = new Blob([res.data as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Сотрудники.xlsx";
  link.click();
  URL.revokeObjectURL(link.href);
};
