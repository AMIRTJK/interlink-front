import { IAdminUser, IRoleShort } from "@entities/hr";
import { getEnvVar } from "@shared/config";
import { buildFormData } from "@shared/lib";
import type { IEmployeeFormValues } from "./formValues";

export { applyPassportOcr } from "./passportOcr";

// Аватар сотрудника: backend возвращает готовый публичный photo_url — используем его.
// Внутренний photo_path напрямую в <img src> не годится; достраиваем URL из него лишь
// как запасной вариант для старых записей, у которых photo_url ещё не пришёл
// (такие фото лежат в приватном хранилище и, скорее всего, не откроются — нужен повторный аплоад).
export const resolveEmployeePhotoUrl = (
  user?: Pick<IAdminUser, "photo_url" | "photo_path"> | null
): string => {
  if (!user) return "";
  if (user.photo_url) return user.photo_url;
  const path = user.photo_path;
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("data:")) {
    return path;
  }
  const apiHost = getEnvVar("VITE_API_URL") || "";
  const host = apiHost.endsWith("/") ? apiHost.slice(0, -1) : apiHost;
  let p = path.replace(/^\/+/, "");
  if (!p.startsWith("storage/")) p = `storage/${p}`;
  return `${host}/${p}`;
};

export const transformOrgs = (res: unknown) => {
  const data = (res as { data: { data: { id: number; name: string }[] } })?.data?.data || [];
  return data.map((o) => ({ value: String(o.id), label: o.name }));
};

export const transformDeps = (res: unknown) => {
  const data = (res as { data: { data: { id: number; name: string }[] } })?.data?.data || [];
  return data.map((d) => ({ value: String(d.id), label: d.name }));
};

export const transformRoles = (res: unknown) => {
  const raw = (res as { data: { data: { id: number; name: string }[] } | { id: number; name: string }[] })?.data;
  const items = (Array.isArray(raw) ? raw : (raw as { data: { id: number; name: string }[] })?.data) || [];
  return items.map((r) => ({ value: r.name, label: r.name }));
};

export const onlyDigits9 = (v: string) => (v || "").replace(/\D/g, "").slice(0, 9);

export const STATUS_OPTIONS = [
  { value: "active", label: "Активен" },
  { value: "vacation", label: "В отпуске" },
  { value: "business_trip", label: "В командировке" },
];

export const GENDER_OPTIONS = [
  { value: "male", label: "Мужской" },
  { value: "female", label: "Женский" },
];

/** API отдаёт дату и как ISO со временем, и через пробел — форме нужна только дата. */
const toFormDate = (raw?: string | null) => raw?.split(/[T ]/)[0] || undefined;

export const mapEmployeeToForm = (employee: IAdminUser) => {
  const cleanPhone = (v?: string) =>
    (v || "").replace(/\D/g, "").replace(/^992/, "").slice(0, 9);

  const deptIds = employee.departments?.length
    ? employee.departments.map((d) => String(d.id))
    : employee.department?.id
      ? [String(employee.department.id)]
      : undefined;

  const rawRoles: (IRoleShort | string)[] = employee.roles || [];
  const roles = rawRoles
    .map((r) => (typeof r === "string" ? r : r?.name))
    .filter(Boolean);

  return {
    first_name: employee.first_name,
    last_name: employee.last_name,
    middle_name: employee.middle_name,
    position: employee.position,
    corporate_email: employee.corporate_email,
    personal_email: employee.personal_email,
    hr_status: employee.hr_status || employee.status,
    salary: employee.salary ? Number(employee.salary) : undefined,
    phone: cleanPhone(employee.phone),
    personal_phone: cleanPhone(employee.personal_phone),
    corporate_phone: cleanPhone(employee.corporate_phone),
    birth_date: toFormDate(employee.birth_date),
    hire_date: toFormDate(employee.hire_date),
    salary_currency: employee.salary_currency || undefined,
    gender: employee.gender,
    passport_series: employee.passport_series,
    passport_number: employee.passport_number,
    inn: employee.inn,
    address: employee.address,
    bank_account: employee.bank_account,
    supervisor_id: employee.supervisor_id
      ? String(employee.supervisor_id)
      : undefined,
    organization_id: employee.organization_id
      ? String(employee.organization_id)
      : employee.organization?.id
        ? String(employee.organization.id)
        : undefined,
    department_ids: deptIds,
    roles: roles.length ? roles : undefined,
    bio: employee.bio || "",
  };
};

/**
 * Поле, которого API может ещё не знать. Пустое не отправляем вовсе; пустая строка
 * уходит, только если сервер сам вернул значение, а пользователь его очистил.
 */
const optionalField = (value?: string, saved?: string | null) =>
  value || (saved ? "" : undefined);

/** `saved` — редактируемый сотрудник; при создании и дублировании не передаётся. */
export const prepareEmployeePayload = (
  values: IEmployeeFormValues,
  saved?: Pick<IAdminUser, "hire_date" | "salary_currency"> | null,
) => {
  const withCode = (v: unknown) => {
    const s = String(v || "").trim();
    if (!s) return undefined;
    return s.startsWith("+") ? s : `+992${s}`;
  };

  const deptIds = Array.isArray(values.department_ids)
    ? values.department_ids.map(Number)
    : undefined;

  return {
    ...values,
    phone: withCode(values.phone),
    personal_phone: withCode(values.personal_phone),
    corporate_phone: withCode(values.corporate_phone),
    organization_id: values.organization_id ? Number(values.organization_id) : undefined,
    supervisor_id: values.supervisor_id
      ? Number(values.supervisor_id)
      : undefined,
    department_ids: deptIds,
    salary: values.salary ? Number(values.salary) : undefined,
    hire_date: optionalField(values.hire_date, saved?.hire_date),
    salary_currency: optionalField(values.salary_currency, saved?.salary_currency),
  };
};

// Максимальный размер фото сотрудника/профиля — 5 MB (ограничение Backend).
export const MAX_PHOTO_SIZE_MB = 5;

/**
 * Собирает payload сотрудника (все поля формы + файл фото `photo` + паспортные/OCR-поля)
 * в multipart/form-data. Отправляется в POST /api/v1/admin/users или
 * PUT /api/v1/admin/users/{id} — фото передаётся прямо в запросе создания/редактирования.
 */
export const buildEmployeeFormData = (payload: Record<string, unknown>): FormData =>
  buildFormData(payload);

/** Только подсказка: сохранить сотрудника такая дата не мешает. */
export const isHiredBeforeBirth = ({ hire_date, birth_date }: IEmployeeFormValues) =>
  Boolean(hire_date && birth_date && hire_date < birth_date);

export const validateEmployee = (values: IEmployeeFormValues, isEdit: boolean) => {
  const errs: Record<string, string> = {};
  if (!values.last_name) errs.last_name = "Введите фамилию";
  if (!values.first_name) errs.first_name = "Введите имя";
  if (!values.organization_id) errs.organization_id = "Выберите организацию";
  if (!values.department_ids || values.department_ids.length === 0) errs.department_ids = "Выберите отдел";
  if (!values.position) errs.position = "Введите должность";
  if (!values.roles || values.roles.length === 0) errs.roles = "Выберите роли";
  if (!values.birth_date) errs.birth_date = "Укажите дату рождения";
  if (!values.gender) errs.gender = "Выберите пол";
  if (!values.passport_series) errs.passport_series = "Введите серию паспорта";
  else if (!/^[A-ZА-ЯЁ]{1}$/i.test(values.passport_series)) errs.passport_series = "1 заглавная буква";
  if (!values.passport_number) errs.passport_number = "Введите номер паспорта";
  else if (!/^\d{8}$/.test(values.passport_number)) errs.passport_number = "Введите 8 цифр";
  if (!values.inn) errs.inn = "Введите ИНН";
  else if (!/^\d{9}$/.test(values.inn)) errs.inn = "Введите 9 цифр";
  if (!values.address) errs.address = "Введите адрес";

  if (!isEdit) {
    if (!values.phone) errs.phone = "Введите телефон";
    else if (!/^\d{9}$/.test(values.phone)) errs.phone = "Введите 9 цифр";
    if (!values.password) errs.password = "Введите пароль";
  } else {
    if (values.phone && !/^\d{9}$/.test(values.phone)) errs.phone = "Введите 9 цифр";
  }

  const emailRegex = /\S+@\S+\.\S+/;
  if (values.corporate_email && !emailRegex.test(values.corporate_email)) {
    errs.corporate_email = "Некорректный email";
  }
  if (values.personal_email && !emailRegex.test(values.personal_email)) {
    errs.personal_email = "Некорректный email";
  }
  if (values.corporate_phone && !/^\d{9}$/.test(values.corporate_phone)) {
    errs.corporate_phone = "Введите 9 цифр";
  }
  if (values.personal_phone && !/^\d{9}$/.test(values.personal_phone)) {
    errs.personal_phone = "Введите 9 цифр";
  }

  return errs;
};

export const MONTHS = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];

export const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export const getDaysInMonth = (year: number, month: number) => {
  return new Date(year, month + 1, 0).getDate();
};

export const getFirstDayOfMonth = (year: number, month: number) => {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1;
};

export const getInputClasses = (hasError?: boolean, disabled?: boolean) => {
  const inputShell = "w-full rounded-xl border text-sm outline-none transition-colors";
  if (disabled) return `${inputShell} border-gray-200 bg-gray-100 dark:border-th-raised dark:bg-th-base text-gray-400 dark:text-slate-600 cursor-not-allowed`;
  if (hasError) return `${inputShell} border-red-300 bg-red-50/30 dark:border-red-900/50 dark:bg-red-950/10 text-gray-800 dark:text-slate-200 focus:border-red-400 focus:ring-2 focus:ring-red-500/20`;
  return `${inputShell} border-gray-200 bg-gray-50 dark:border-th-raised dark:bg-th-base/50 text-gray-800 dark:text-slate-200 focus:border-th-accent-400 focus:ring-2 focus:ring-th-accent-500/20`;
};
