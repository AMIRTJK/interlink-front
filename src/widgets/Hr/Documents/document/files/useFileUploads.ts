import { useState } from "react";
import { validateFile } from "@shared/lib";
import { toast } from "@shared/lib/toast";
import { createId } from "../../../Settings/common";
import { useDocumentMutations } from "../../api";
import { DOCUMENT_FILE_RULES, DOCUMENT_FILES_MAX, type ILocalDocument } from "../../model";

export interface IUpload {
  id: string;
  file: File;
  status: "waiting" | "saving" | "failed";
  error: string;
  /** Неподходящий файл повтором не исправить. */
  canRetry: boolean;
}

const LIMIT_TEXT = `К документу можно прикрепить не больше ${DOCUMENT_FILES_MAX} файлов`;

const toUpload = (file: File): IUpload => {
  const result = validateFile(file, DOCUMENT_FILE_RULES);
  return {
    id: createId(),
    file,
    status: result.ok ? "waiting" : "failed",
    error: result.ok ? "" : result.error,
    canRetry: result.ok,
  };
};

/** Очередь загрузки: файлы сохраняются по одному, неудачный ждёт повтора. */
export const useFileUploads = (
  { id: documentId, files, status }: ILocalDocument,
  onUploaded?: (fileId: string) => void,
) => {
  const { addFile } = useDocumentMutations();
  const [uploads, setUploads] = useState<IUpload[]>([]);

  const activeCount = uploads.filter((upload) => upload.status !== "failed").length;
  const freeSlots = Math.max(0, DOCUMENT_FILES_MAX - files.length - activeCount);

  const patch = (id: string, change: Partial<IUpload>) =>
    setUploads((current) =>
      current.map((upload) => (upload.id === id ? { ...upload, ...change } : upload)),
    );

  const dismiss = (id: string) =>
    setUploads((current) => current.filter((upload) => upload.id !== id));

  const run = async (queue: IUpload[]) => {
    let lastFileId: string | undefined;
    for (const { id, file } of queue) {
      patch(id, { status: "saving", error: "" });
      const saved = await addFile(documentId, file).catch((error: unknown) => {
        const text = error instanceof Error ? error.message : "Не удалось сохранить файл";
        patch(id, { status: "failed", error: text });
        return null;
      });
      if (!saved) continue;
      dismiss(id);
      lastFileId = saved.files.at(-1)?.id;
    }
    if (lastFileId) onUploaded?.(lastFileId);
  };

  const add = (picked: File[]) => {
    const checked = picked.map(toUpload);
    const accepted = checked.filter(({ canRetry }) => canRetry);
    const queue = accepted.slice(0, freeSlots);
    if (accepted.length > queue.length) {
      toast.error(`${LIMIT_TEXT}. Не добавлено: ${accepted.length - queue.length}`);
    }
    setUploads((current) => [
      ...current,
      ...checked.filter(({ canRetry }) => !canRetry),
      ...queue,
    ]);
    void run(queue);
  };

  const retry = (upload: IUpload) => {
    if (freeSlots === 0) toast.error(LIMIT_TEXT);
    else void run([upload]);
  };

  return {
    uploads,
    add,
    retry,
    dismiss,
    /** Аннулированный документ больше не меняется. */
    canAdd: status !== "cancelled" && freeSlots > 0,
    isFull: freeSlots === 0,
  };
};

export type TFileUploads = ReturnType<typeof useFileUploads>;
