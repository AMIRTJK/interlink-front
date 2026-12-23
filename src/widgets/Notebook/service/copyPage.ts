import { createDraftKey, createId } from "../lib/createId";
import { toFieldTitle } from "../lib/content";
import { getAttachmentIds } from "../lib/text";
import { TITLE_MAX_LENGTH, type INotePage } from "../model";
import { TEXTS } from "../texts";
import type { INotebookService } from "./notebookService";
import { openPage } from "./openPage";

/** Дубль страницы со своими копиями файлов. Возвращает ключ новой страницы. */
export const copyPage = async (service: INotebookService, page: INotePage): Promise<string> => {
  const { repository, autosave } = service;
  await autosave.flush(page.key);
  const source = await openPage(autosave, repository, page, () => undefined);
  const key = createDraftKey();
  let { html } = source;
  for (const sourceId of new Set(getAttachmentIds(html))) {
    const id = createId();
    await repository.copyAttachment(sourceId, id, key);
    // Id случайные и длинные, в тексте страницы таких строк быть не может.
    html = html.replaceAll(sourceId, id);
  }
  const title = `${toFieldTitle(source.title)} ${TEXTS.copySuffix}`.trim();
  void autosave.create(key, page.sectionId, { title: title.slice(0, TITLE_MAX_LENGTH), html });
  return key;
};
