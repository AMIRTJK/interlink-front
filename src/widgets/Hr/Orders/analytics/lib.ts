import { DOCUMENT_STATUSES } from "../../Documents/model";
import { toTypeKey } from "../catalog";
import type { IOrderItem } from "../model";
import { ORDER_STATUS_META } from "../ordersStore";

export interface IOrderStat {
  key: string;
  label: string;
  count: number;
}

export interface IStatusStat extends IOrderStat {
  chip: string;
}

/** Статус сервера, которого портал не знает: цвет ему не приписываем. */
const UNKNOWN_CHIP = "bg-slate-100 text-slate-600 dark:bg-th-high dark:text-slate-300";

/** Число приказов по каждой подписи, по убыванию. Регистр и «ё» подписи не различают. */
const countByLabel = (labels: string[]): IOrderStat[] => {
  const stats = new Map<string, IOrderStat>();
  for (const label of labels) {
    const key = toTypeKey(label);
    const saved = stats.get(key);
    stats.set(key, { key, label: saved?.label ?? label.trim(), count: (saved?.count ?? 0) + 1 });
  }
  return [...stats.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label, "ru"),
  );
};

const getStatuses = (orders: IOrderItem[]): IStatusStat[] => {
  const unknown = orders.filter(({ status }) => status === null);
  return [
    ...DOCUMENT_STATUSES.map((status) => ({
      key: status,
      label: ORDER_STATUS_META[status].label,
      chip: ORDER_STATUS_META[status].chip,
      count: orders.filter((order) => order.status === status).length,
    })),
    ...countByLabel(unknown.map(({ rawStatus }) => rawStatus.trim() || "Без статуса")).map(
      (stat) => ({ ...stat, key: `raw-${stat.key}`, chip: UNKNOWN_CHIP }),
    ),
  ];
};

/** Сводка по приказам, оставшимся после поиска и фильтров. */
export const getSummary = (orders: IOrderItem[]) => {
  const departments = orders.map(({ department }) => department.trim()).filter(Boolean);
  return {
    ordersCount: orders.length,
    employeesCount: new Set(orders.map(({ employeeId }) => employeeId).filter(Boolean)).size,
    departmentsCount: new Set(departments).size,
    withoutDepartment: orders.length - departments.length,
    types: countByLabel(orders.map(({ typeName }) => typeName.trim() || "Без вида")),
    statuses: getStatuses(orders),
    /** «Утверждён» сервера входит в «Подписан»: без пояснения число разошлось бы с реестром. */
    renamed: countByLabel(
      orders.flatMap(({ status, rawStatus }) =>
        status === "signed" && rawStatus.trim() ? [rawStatus] : [],
      ),
    ),
  };
};
