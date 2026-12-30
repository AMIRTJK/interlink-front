import { AppRoutes } from "@shared/config";
import type { ISheetRecord, TDocumentStatus } from "../Documents/model";
import { formatDay } from "../EmployeePage/documentModel";
import { findOrderType, type IOrderType } from "./catalog";
import type { ILocalOrder, IOrderItem } from "./model";
import { toIsoDate } from "./orderPayload";
import { ORDER_STATUS_LABELS, type IOrderRecord } from "./server/model";

const LOCAL_PREFIX = "p-";
const SERVER_PREFIX = "s-";

export const getLocalOrderKey = (id: string) => `${LOCAL_PREFIX}${id}`;

/** Что стоит в адресе страницы приказа; `null` — ссылка неверна. */
export const parseOrderKey = (key: string): { source: "local" | "server"; id: string } | null => {
  if (key.startsWith(LOCAL_PREFIX)) return { source: "local", id: key.slice(LOCAL_PREFIX.length) };
  if (key.startsWith(SERVER_PREFIX)) return { source: "server", id: key.slice(SERVER_PREFIX.length) };
  return null;
};

export const getOrderPath = (key: string) => AppRoutes.HR_ORDER.replace(":orderKey", key);

/** «№ ПР-2026-001»: сервер иногда присылает номер уже со знаком. */
export const formatOrderNumber = (number: string) => {
  const text = number.replace(/^№\s*/, "").trim();
  return text ? `№ ${text}` : "Без номера";
};

/** Кто и когда подписал; у возвращённых и неподписанных пусто. */
export const getSignature = ({ history }: Pick<ISheetRecord, "history">) =>
  history.findLast(({ status }) => status === "signed") ?? null;

export const fromLocalOrder = (order: ILocalOrder, photo: string | null): IOrderItem => {
  const signature = getSignature(order);
  return {
    key: getLocalOrderKey(order.id),
    source: "local",
    typeId: order.typeId,
    typeName: order.typeName,
    title: order.title,
    number: order.number,
    employeeId: order.employeeId,
    employeeName: order.employeeName,
    position: order.position,
    department: order.department,
    photo,
    date: order.orderDate,
    status: order.status,
    rawStatus: "",
    signedBy: signature
      ? `${signature.signer || signature.author}, ${formatDay(signature.signedOn || signature.at)}`
      : "",
    local: order,
    server: null,
  };
};

/** «Утверждён» в ТЗ не описан: по смыслу это уже подписанный приказ. */
const SERVER_STATUSES: Partial<Record<string, TDocumentStatus>> = {
  draft: "draft",
  pending: "on_signing",
  signed: "signed",
  approved: "signed",
  cancelled: "cancelled",
  canceled: "cancelled",
};

interface IEmployeeFacts {
  department: string;
  photo: string | null;
}

export const fromServerOrder = (
  order: IOrderRecord,
  types: readonly IOrderType[],
  employee?: IEmployeeFacts,
): IOrderItem => {
  const type = findOrderType(types, order.type);
  return {
    key: `${SERVER_PREFIX}${order.id}`,
    source: "server",
    typeId: type?.id ?? null,
    typeName: type?.name ?? (order.type || "Без вида"),
    title: order.type || "Без названия",
    number: order.number || "",
    employeeId: order.employeeId,
    employeeName: order.employeeName,
    position: order.employeePosition === "—" ? "" : order.employeePosition,
    department: employee?.department ?? "",
    photo: order.employeePhoto || (employee?.photo ?? null),
    date: toIsoDate(order.orderDate) || toIsoDate(order.date),
    status: SERVER_STATUSES[order.status] ?? null,
    rawStatus:
      order.status === "approved" || !SERVER_STATUSES[order.status]
        ? (ORDER_STATUS_LABELS[order.status] ?? order.status ?? "")
        : "",
    signedBy: order.ministerSigned ? order.ministerName || "Подписан" : "",
    local: null,
    server: order,
  };
};

const PLURAL_RULES = new Intl.PluralRules("ru");

/** «1 приказ», «2 приказа», «5 приказов». */
export const formatOrdersCount = (count: number) => {
  const words: Partial<Record<Intl.LDMLPluralRule, string>> = { one: "приказ", few: "приказа" };
  return `${count} ${words[PLURAL_RULES.select(count)] ?? "приказов"}`;
};
