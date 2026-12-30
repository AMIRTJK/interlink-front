import type { IDocumentContent } from "../../Documents/model";
import { DocumentStorageError } from "../../Documents/storage";
import { toPromise } from "../../Documents/storage/database";
import {
  addVersion,
  createNumber,
  createSheetFields,
  createSheetRepository,
} from "../../Documents/storage/sheetRepository";
import type { ILocalOrder, IOrderApplication } from "../model";

export type TNewOrder = Pick<
  ILocalOrder,
  | "typeId"
  | "typeName"
  | "title"
  | "employeeId"
  | "employeeName"
  | "position"
  | "department"
  | "organizationId"
  | "orderDate"
  | "basis"
  | "sourceId"
> & {
  /** Текст листа с уже выданным номером. */
  buildContent: (number: string) => IDocumentContent;
};

export const ordersRepository = createSheetRepository<ILocalOrder>("interlink-hr-orders");

/**
 * Создаёт все приказы или ни одного. Повтор с тем же `batchId` возвращает уже
 * созданные: второе нажатие и повтор после ошибки не плодят дубли.
 */
export const createOrders = (
  batchId: string,
  items: TNewOrder[],
  numberFormat: string,
  author: string,
) =>
  ordersRepository.run(["documents", "versions", "counters"], "readwrite", async (transaction) => {
    const store = transaction.objectStore("documents");
    const existing = (await toPromise(store.getAll())) as ILocalOrder[];
    const repeated = existing
      .filter((order) => order.batchId === batchId)
      .sort((a, b) => a.number.localeCompare(b.number, "ru", { numeric: true }));
    if (repeated.length > 0) return repeated;

    const created: ILocalOrder[] = [];
    for (const { buildContent, ...item } of items) {
      const number = await createNumber(transaction, numberFormat);
      const content = buildContent(number);
      const order: ILocalOrder = {
        ...createSheetFields(),
        ...item,
        number,
        content,
        batchId,
        status: "draft",
        application: null,
      };
      await toPromise(store.add(order));
      await addVersion(transaction, order.id, content, author);
      created.push(order);
    }
    return created;
  });

/** Применить можно только подписанный приказ и только один раз. */
export const markApplied = (id: string, application: IOrderApplication) =>
  ordersRepository.patch(id, (current) => {
    if (current.application) throw new DocumentStorageError("applied");
    if (current.status !== "signed") throw new DocumentStorageError("locked");
    return { application };
  });
