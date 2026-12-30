import { canRemoveDocument } from "../../Documents/storage";
import { formatDay } from "../../EmployeePage/documentModel";
import type { IHrOption } from "../../common";
import type { IOrderType } from "../catalog";
import { formatOrderNumber } from "../lib";
import type { IOrderItem } from "../model";
import { ALL, type IFilterOptions, type IOrderFilters, type IPeriod } from "./model";

/** У вида с сервера, которого нет в каталоге, вместо id — его название. */
const getTypeKey = ({ typeId, typeName }: IOrderItem) => typeId ?? typeName;

/** Виды каталога и те, что остались только в самих приказах; отделы — из приказов. */
export const buildFilterOptions = (
  types: readonly IOrderType[],
  orders: IOrderItem[],
): IFilterOptions => {
  const names = new Map(types.map(({ id, name }) => [id, name]));
  const departments = new Set<string>();
  for (const order of orders) {
    const key = getTypeKey(order);
    if (!names.has(key)) names.set(key, order.typeName);
    if (order.department) departments.add(order.department);
  }
  return {
    types: [...names].map(([value, label]): IHrOption => ({ value, label })),
    departments: [...departments]
      .sort((a, b) => a.localeCompare(b, "ru", { numeric: true }))
      .map((name) => ({ value: name, label: name })),
  };
};

export const getValues = (options: IHrOption[]) => [ALL, ...options.map(({ value }) => value)];

export const isPeriodReversed = ({ from, to }: IPeriod) => from !== "" && to !== "" && from > to;

/** Перепутанные даты меняем местами: пустой список вместо приказов ничего бы не объяснил. */
const normalizePeriod = ({ from, to }: IPeriod): IPeriod =>
  isPeriodReversed({ from, to }) ? { from: to, to: from } : { from, to };

/** «01.01.2026 – 05.02.2026», «с 01.01.2026»; пусто — период не задан. */
export const formatPeriod = (period: IPeriod) => {
  const { from, to } = normalizePeriod(period);
  if (from && to) return from === to ? formatDay(from) : `${formatDay(from)} – ${formatDay(to)}`;
  if (from) return `с ${formatDay(from)}`;
  return to ? `по ${formatDay(to)}` : "";
};

const toSearchText = (parts: string[]) =>
  parts.join("\n").toLowerCase().replaceAll("ё", "е").replaceAll("№", " ");

/** Поиск по словам: «Иванова отпуск» находит приказы Ивановой об отпуске. */
export const selectOrders = (orders: IOrderItem[], filters: IOrderFilters, search: string) => {
  const words = toSearchText([search]).split(/\s+/).filter(Boolean);
  const { from, to } = normalizePeriod(filters);

  return orders.filter((order) => {
    if (filters.type !== ALL && getTypeKey(order) !== filters.type) return false;
    if (filters.department !== ALL && order.department !== filters.department) return false;
    if (filters.status !== ALL && order.status !== filters.status) return false;
    // Приказ без даты ни в один период не входит.
    if ((from || to) && !order.date) return false;
    if ((from && order.date < from) || (to && order.date > to)) return false;
    if (words.length === 0) return true;

    const { number, title, employeeName, typeName, department } = order;
    const text = toSearchText([number, title, employeeName, typeName, department]);
    return words.every((word) => text.includes(word));
  });
};

export const hasFilters = ({ type, department, status, from, to }: IOrderFilters) =>
  type !== ALL || department !== ALL || status !== ALL || from !== "" || to !== "";

/** Созданные только что — первыми: приказ задним числом иначе ушёл бы на дальнюю страницу. */
export const putNewFirst = (orders: IOrderItem[], newKeys: string[]) => {
  if (newKeys.length === 0) return orders;
  const fresh = new Set(newKeys);
  return [
    ...orders.filter(({ key }) => fresh.has(key)),
    ...orders.filter(({ key }) => !fresh.has(key)),
  ];
};

export const canRemoveOrder = ({ local }: IOrderItem) => local !== null && canRemoveDocument(local);

/** Название действия для экранного диктора: одинаковых кнопок на странице много. */
export const describeOrder = ({ number, title, employeeName }: IOrderItem) =>
  `${formatOrderNumber(number)}, ${title}, ${employeeName}`;

/** Сведения через точку, без пустых и прочерков. */
export const joinFacts = (parts: string[]) =>
  parts.filter((part) => part && part !== "—").join(" · ");

const PLURAL_RULES = new Intl.PluralRules("ru");

/** «3 из 21 приказа», «3 из 10 приказов». */
export const formatOrdersPart = (count: number, total: number) =>
  `${count} из ${total} ${PLURAL_RULES.select(total) === "one" ? "приказа" : "приказов"}`;
