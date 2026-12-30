import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { toast } from "@shared/lib/toast";
import { ConfirmDialog } from "../../../Settings/common";
import { useDocumentMutations } from "../../api";
import type { IDocumentFile, ILocalDocument } from "../../model";
import { canRemoveFiles } from "../../storage";
import { FileRow } from "./FileRow";
import { UploadRow } from "./UploadRow";
import type { TFileUploads } from "./useFileUploads";

interface IProps {
  document: ILocalDocument;
  uploads: TFileUploads;
  /** Только в рабочей области: выбранный файл показан рядом. */
  selectedId?: string | null;
  onOpen: (file: IDocumentFile) => void;
  /** До удаления: экран успевает перейти на соседний файл. */
  onRemoving?: (file: IDocumentFile) => void;
}

export const FileList = ({ document, uploads, selectedId, onOpen, onRemoving }: IProps) => {
  const { removeFile } = useDocumentMutations();
  const [removing, setRemoving] = useState<IDocumentFile | null>(null);
  const canRemove = canRemoveFiles(document);

  const handleRemove = async () => {
    if (!removing) return;
    setRemoving(null);
    onRemoving?.(removing);
    const saved = await removeFile(document.id, removing.id).catch(() => null);
    if (saved) toast.success("Файл удалён");
  };

  return (
    <>
      {(document.files.length > 0 || uploads.uploads.length > 0) && (
        <ul className="space-y-2">
          {document.files.map((file) => (
            <FileRow
              key={file.id}
              file={file}
              isSelected={selectedId === undefined ? undefined : file.id === selectedId}
              onOpen={() => onOpen(file)}
              onRemove={canRemove ? () => setRemoving(file) : undefined}
            />
          ))}
          {uploads.uploads.map((upload) => (
            <UploadRow
              key={upload.id}
              upload={upload}
              onRetry={() => uploads.retry(upload)}
              onDismiss={() => uploads.dismiss(upload.id)}
            />
          ))}
        </ul>
      )}
      <AnimatePresence>
        {removing && (
          <ConfirmDialog
            key="remove-file"
            title="Удалить файл?"
            text={`«${removing.name}» удалится безвозвратно.`}
            confirmText="Удалить"
            onConfirm={() => void handleRemove()}
            onClose={() => setRemoving(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
};
