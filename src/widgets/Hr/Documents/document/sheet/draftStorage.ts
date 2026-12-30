import { tokenControl } from "@shared/lib";
import { PAGE_MARGINS, type IDocumentContent } from "../../model";

export interface ISheetDraft {
  content: IDocumentContent;
  savedAt: string;
}

/** Ключ с учётной записью: другой человек в той же вкладке чужих правок не увидит. */
const getKey = (documentId: string) =>
  `hr_document_draft:${tokenControl.getUserId() ?? "guest"}:${documentId}`;

const parseDraft = (raw: string): ISheetDraft | null => {
  const value = JSON.parse(raw) as { savedAt?: unknown; content?: Partial<IDocumentContent> } | null;
  const content = value?.content;
  const margins = PAGE_MARGINS.find((item) => item === content?.margins);
  if (typeof value?.savedAt !== "string" || typeof content?.html !== "string" || !margins) {
    return null;
  }
  const blankId = typeof content.blankId === "string" ? content.blankId : null;
  return { savedAt: value.savedAt, content: { html: content.html, blankId, margins } };
};

/** Несохранённые правки листа: переживают F5 и кнопку «Назад», но не закрытие вкладки. */
export const readDraft = (documentId: string): ISheetDraft | null => {
  try {
    const raw = sessionStorage.getItem(getKey(documentId));
    return raw === null ? null : parseDraft(raw);
  } catch {
    return null;
  }
};

export const writeDraft = (documentId: string, content: IDocumentContent) => {
  const draft: ISheetDraft = { content, savedAt: new Date().toISOString() };
  try {
    sessionStorage.setItem(getKey(documentId), JSON.stringify(draft));
  } catch (error) {
    console.error("Не удалось сберечь правки документа", error);
  }
};

export const removeDraft = (documentId: string) => sessionStorage.removeItem(getKey(documentId));
