import dayjs from "dayjs";
import type { IHrDocument } from "@entities/hr";
import { formatDate } from "./lib";

export interface IEmployeeDocument extends IHrDocument {
  // API номер пока не отдаёт: запрошен у бэкенда.
  number?: string | number | null;
}

interface IChipMeta {
  label: string;
  chip: string;
}

const NEUTRAL_CHIP = "bg-slate-100 text-slate-600 dark:bg-th-high dark:text-slate-300";
const WARNING_CHIP = "bg-amber-100 text-amber-800 dark:bg-amber-900/35 dark:text-amber-300";
const DANGER_CHIP = "bg-rose-100 text-rose-700 dark:bg-rose-900/35 dark:text-rose-300";

const ON_SIGNING: IChipMeta = { label: "На подписании", chip: WARNING_CHIP };
const CANCELLED: IChipMeta = {
  label: "Аннулирован",
  chip: "bg-slate-200 text-slate-700 dark:bg-th-higher dark:text-slate-200",
};

const DOCUMENT_STATUSES: Partial<Record<string, IChipMeta>> = {
  draft: { label: "Черновик", chip: NEUTRAL_CHIP },
  pending: ON_SIGNING,
  on_signing: ON_SIGNING,
  signed: {
    label: "Подписан",
    chip: "bg-teal-100 text-teal-800 dark:bg-teal-900/35 dark:text-teal-300",
  },
  active: {
    label: "Действует",
    chip: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/35 dark:text-emerald-300",
  },
  expired: { label: "Истёк", chip: DANGER_CHIP },
  cancelled: CANCELLED,
  annulled: CANCELLED,
};

/** Незнакомый статус показываем как пришёл: полный список статусов сервера неизвестен. */
export const getDocumentStatus = (status: string): IChipMeta =>
  DOCUMENT_STATUSES[status] ?? { label: status, chip: NEUTRAL_CHIP };

const ISO_DAY = /^\d{4}-\d{2}-\d{2}/;
const RU_DAY = /^(\d{2})\.(\d{2})\.(\d{4})/;

/**
 * День в виде YYYY-MM-DD для поля даты. Время отрезаем, а не переводим: иначе
 * часовой пояс сдвинул бы срок на соседний день.
 */
export const toDay = (value?: string | null): string => {
  if (!value) return "";
  const russian = RU_DAY.exec(value);
  if (russian) return `${russian[3]}-${russian[2]}-${russian[1]}`;
  return ISO_DAY.exec(value)?.[0] ?? "";
};

export const formatDay = (value?: string | null): string => formatDate(toDay(value) || value);

const EXPIRING_SOON_DAYS = 30;

/** Предупреждение о сроке: документ просрочен или истекает в ближайшие 30 дней. */
export const getExpiryWarning = (expiresAt?: string | null): IChipMeta | null => {
  const day = toDay(expiresAt);
  if (!day) return null;
  const daysLeft = dayjs(day).diff(dayjs().startOf("day"), "day");
  if (daysLeft < 0) return { label: "Просрочен", chip: DANGER_CHIP };
  if (daysLeft === 0) return { label: "Истекает сегодня", chip: WARNING_CHIP };
  if (daysLeft <= EXPIRING_SOON_DAYS) {
    return { label: `Истекает через ${daysLeft} дн.`, chip: WARNING_CHIP };
  }
  return null;
};
