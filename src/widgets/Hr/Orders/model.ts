import type { ISheetRecord, TDocumentStatus } from "../Documents/model";
import type { IOrderRecord } from "./server/model";

/** Что приказ может поменять в карточке сотрудника. */
export type TOrderChangeField = "position" | "department" | "status";

export interface IOrderChange {
  field: TOrderChangeField;
  /** Как это читает человек: название отдела, подпись статуса. */
  from: string;
  to: string;
}

/** Отметка о том, что приказ применён к карточке; второй раз применить нельзя. */
export interface IOrderApplication {
  at: string;
  author: string;
  changes: IOrderChange[];
}

/**
 * Приказ временного хранилища портала. Должность и подразделение — на момент
 * издания: после перевода приказ не должен менять свои сведения.
 */
export interface ILocalOrder extends ISheetRecord {
  typeId: string;
  typeName: string;
  employeeId: number;
  employeeName: string;
  position: string;
  department: string;
  organizationId: number | null;
  /** `YYYY-MM-DD`. */
  orderDate: string;
  basis: string;
  /** Общий у приказов, созданных одним нажатием; по нему же узнаём повтор. */
  batchId: string;
  /** Из какого приказа создан. */
  sourceId: string | null;
  application: IOrderApplication | null;
}

/** Строка реестра: приказ сервера или временного хранилища. */
export interface IOrderItem {
  /** Уникален среди обоих источников и стоит в адресе страницы приказа. */
  key: string;
  source: "local" | "server";
  /** `null` — вид с сервера, которого нет в каталоге. */
  typeId: string | null;
  typeName: string;
  title: string;
  number: string;
  employeeId: number;
  employeeName: string;
  position: string;
  /** Сервер подразделение в приказе не отдаёт: пусто. */
  department: string;
  photo: string | null;
  /** `YYYY-MM-DD`; пусто — сервер дату не прислал. */
  date: string;
  status: TDocumentStatus | null;
  /** Подпись статуса сервера, если она отличается от нашей: «Утверждён». */
  rawStatus: string;
  /** «Иванов И. И., 30.12.2026»; пусто — не подписан. */
  signedBy: string;
  local: ILocalOrder | null;
  server: IOrderRecord | null;
}

export const ORDER_BATCH_MAX = 200;
export const ORDER_TITLE_MAX = 200;
export const ORDER_BASIS_MAX = 1000;
export const ORDER_PAGE_SIZE = 24;
