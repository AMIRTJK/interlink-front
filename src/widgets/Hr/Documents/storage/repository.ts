import type { IDocumentContent, ILocalDocument, TDocumentFormat } from "../model";
import { DocumentStorageError, toPromise } from "./database";
import { addVersion, createNumber, createSheetFields, createSheetRepository } from "./sheetRepository";

export interface INewDocument {
  employeeId: number;
  typeId: string;
  title: string;
  format: TDocumentFormat;
  /** Текст листа с уже подставленным номером; у сканов не вызывается. */
  buildContent: (number: string) => IDocumentContent;
}

export const documentsRepository = createSheetRepository<ILocalDocument>("interlink-hr-documents");

/** Создаёт все документы или ни одного. */
export const createDocuments = (items: INewDocument[], numberFormat: string, author: string) =>
  documentsRepository.run(
    ["documents", "versions", "counters"],
    "readwrite",
    async (transaction) => {
      const created: ILocalDocument[] = [];
      for (const { buildContent, ...item } of items) {
        const isSheet = item.format === "a4";
        const number = isSheet ? await createNumber(transaction, numberFormat) : "";
        const content = isSheet ? buildContent(number) : null;
        const document: ILocalDocument = {
          ...createSheetFields(),
          ...item,
          number,
          status: isSheet ? "draft" : null,
          expiresAt: null,
          content,
        };
        await toPromise(transaction.objectStore("documents").add(document));
        if (content) await addVersion(transaction, document.id, content, author);
        created.push(document);
      }
      return created;
    },
  );

export const setExpiry = (id: string, expiresAt: string | null) =>
  documentsRepository.patch(id, (current) => {
    if (current.status === "cancelled") throw new DocumentStorageError("locked");
    return { expiresAt };
  });
