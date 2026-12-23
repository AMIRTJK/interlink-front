import { filterValidFiles, toast } from "@shared/lib";
import type { NoteEditor } from "../editor/NoteEditor";
import { ATTACHMENT_MAX_MB, type IAttachment } from "../model";
import type { LocalRepository } from "../storage/localRepository";
import { TEXTS } from "../texts";
import { createId } from "./createId";

const DOWNLOAD_RELEASE_MS = 30_000;
const UNKNOWN_TYPE = "application/octet-stream";

export const showError = (error: unknown) => {
  if (error instanceof Error) toast.error(error.message);
};

const toAttachment = (id: string, pageKey: string, file: File): IAttachment => ({
  id,
  pageKey,
  name: file.name,
  mime: file.type || UNKNOWN_TYPE,
  size: file.size,
  blob: file,
  createdAt: Date.now(),
});

export const saveFile = (repository: LocalRepository, pageKey: string, id: string, file: File) =>
  repository.addAttachment(toAttachment(id, pageKey, file)).catch(showError);

/** Кладёт файлы в хранилище браузера и только потом показывает их на странице. */
export const attachFiles = async (
  editor: NoteEditor,
  repository: LocalRepository,
  pageKey: string,
  files: File[],
) => {
  const { valid, errors } = filterValidFiles(files, { maxMb: ATTACHMENT_MAX_MB });
  errors.forEach((error) => toast.error(error));
  for (const file of valid) {
    const attachment = toAttachment(createId(), pageKey, file);
    try {
      await repository.addAttachment(attachment);
    } catch (error) {
      showError(error);
      return;
    }
    if (editor.isDestroyed) return;
    editor.insertAttachment(attachment);
  }
};

export const downloadBlob = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // Сразу освобождать нельзя: браузер ещё читает файл.
  window.setTimeout(() => URL.revokeObjectURL(url), DOWNLOAD_RELEASE_MS);
};

export const downloadAttachment = async (repository: LocalRepository, id: string) => {
  try {
    const attachment = await repository.getAttachment(id);
    if (attachment) downloadBlob(attachment.blob, attachment.name);
    else toast.error(TEXTS.fileMissing);
  } catch (error) {
    showError(error);
  }
};
