import React, { useState } from "react";

import { toast } from "@shared/lib";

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

    const accepted: AttachedFile[] = [];
    // Лимит общий на письмо, поэтому считаем и уже загруженные вложения.
    let freeSlots = MAX_ATTACHMENTS - attachments.length;

    for (const f of picked) {
      const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
      if (!ATTACHMENT_EXTENSIONS.includes(ext)) {
        toast.error(`«${f.name}»: недопустимый формат файла`);
        continue;
      }
      if (f.size > MAX_ATTACHMENT_SIZE_MB * 1024 * 1024) {
        toast.error(`«${f.name}»: файл больше ${MAX_ATTACHMENT_SIZE_MB} МБ`);
        continue;
      }
      if (freeSlots <= 0) {
        toast.error(`К письму можно прикрепить не больше ${MAX_ATTACHMENTS} файлов`);
        break;
      }
      freeSlots -= 1;
      accepted.push({
        id: `f-${Date.now()}-${f.name}`,
        name: f.name,
        size: formatFileSize(f.size),
        type: ext.toUpperCase() || "FILE",
        // Сам файл держим в стейте до сохранения — он уйдёт на бэкенд
        // вместе с письмом (multipart), отдельной загрузки вложений нет.
        file: f,
      });
    }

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
