import { useCallback, type ChangeEvent } from "react";
import { filterValidFiles, toast } from "@shared/lib";
import { CHAT_ATTACHMENT_MAX_MB } from "../model";

interface IUseComposerFileUploadOptions {
  onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onAttachFiles?: (files: File[]) => void;
}

/**
 * Единая валидация файлов для всех полей ввода чата: выбор через input,
 * перетаскивание и вставка из буфера обмена (Ctrl+V).
 */
export const useComposerFileUpload = ({
  onFileChange,
  onAttachFiles,
}: IUseComposerFileUploadOptions) => {
  const handleAttachFiles = useCallback(
    (files: File[]) => {
      if (!onAttachFiles || !files.length) return;
      const { valid, errors } = filterValidFiles(files, {
        maxMb: CHAT_ATTACHMENT_MAX_MB,
      });
      errors.forEach((error) => toast.error(error));
      if (valid.length > 0) onAttachFiles(valid);
    },
    [onAttachFiles],
  );

  const handleFileInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const selected = Array.from(e.target.files || []);
      if (!selected.length) return;
      if (onAttachFiles) {
        handleAttachFiles(selected);
        e.target.value = "";
        return;
      }
      const { valid, errors } = filterValidFiles(selected, {
        maxMb: CHAT_ATTACHMENT_MAX_MB,
      });
      errors.forEach((error) => toast.error(error));
      if (valid.length > 0) onFileChange(e);
      else e.target.value = "";
    },
    [onAttachFiles, handleAttachFiles, onFileChange],
  );

  return { handleAttachFiles, handleFileInputChange };
};
