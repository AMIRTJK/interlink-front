import React, { useState } from "react";

import { filterValidFiles, toast } from "@shared/lib";

import {
  ATTACHMENT_EXTENSIONS,
  MAX_ATTACHMENTS,
  MAX_ATTACHMENT_SIZE_MB,
} from "../../../lib/constants";
import { formatFileSize } from "../../../lib/utils";
import type { AttachedFile } from "../../../types";

const DEFAULT_DRAFT_FOLDER: string | number = "drafts";

/** Тема, вложения и папка сохраняемого письма. */
export const useLetterDraftState = () => {
  const [subject, setSubject] = useState("");
  const [attachments, setAttachments] = useState<AttachedFile[]>([]);
  const [previewAttachment, setPreviewAttachment] = useState<AttachedFile | null>(null);
  const folder = DEFAULT_DRAFT_FOLDER;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const picked = Array.from(files);
    // Сбрасываем input сразу: иначе повторный выбор того же файла не даст change.
    e.target.value = "";

    const { valid, errors } = filterValidFiles(picked, {
      maxMb: MAX_ATTACHMENT_SIZE_MB,
      ext: ATTACHMENT_EXTENSIONS,
    });
    errors.forEach((error) => toast.error(error));

    // Лимит общий на письмо, поэтому считаем и уже загруженные вложения.
    const freeSlots = Math.max(0, MAX_ATTACHMENTS - attachments.length);
    if (valid.length > freeSlots) {
      toast.error(`К письму можно прикрепить не больше ${MAX_ATTACHMENTS} файлов`);
    }

    const accepted: AttachedFile[] = valid.slice(0, freeSlots).map((f) => {
      const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
      return {
        id: `f-${Date.now()}-${f.name}`,
        name: f.name,
        size: formatFileSize(f.size),
        type: ext.toUpperCase() || "FILE",
        // Сам файл держим в стейте до сохранения — он уйдёт на бэкенд
        // вместе с письмом (multipart), отдельной загрузки вложений нет.
        file: f,
      };
    });

    if (accepted.length) setAttachments((prev) => [...prev, ...accepted]);
  };

  return {
    subject,
    setSubject,
    attachments,
    setAttachments,
    previewAttachment,
    setPreviewAttachment,
    folder,
    handleFileChange,
  };
};

export type TLetterDraftState = ReturnType<typeof useLetterDraftState>;
