import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Paperclip } from "lucide-react";
import type { IDocumentFile, ILocalDocument } from "../../model";
import { FileDialog } from "../files/FileDialog";
import { FileList } from "../files/FileList";
import { UploadButton } from "../files/UploadButton";
import type { TFileUploads } from "../files/useFileUploads";
import { PanelSection, SectionCount } from "./PanelSection";

interface IProps {
  document: ILocalDocument;
  uploads: TFileUploads;
}

export const FilesSection = ({ document, uploads }: IProps) => {
  const [opened, setOpened] = useState<IDocumentFile | null>(null);
  const isEmpty = document.files.length === 0 && uploads.uploads.length === 0;
  return (
    <PanelSection
      title="Файлы и сканы"
      icon={Paperclip}
      extra={<SectionCount count={document.files.length} />}
    >
      {isEmpty && (
        <p className="rounded-2xl border border-dashed border-zinc-300 p-4 text-center text-xs leading-5 text-slate-600 dark:border-th-higher dark:text-slate-300">
          Файлов пока нет. Прикрепите скан или подписанный оригинал.
        </p>
      )}
      <FileList document={document} uploads={uploads} onOpen={setOpened} />
      {document.status !== "cancelled" && <UploadButton uploads={uploads} />}
      <AnimatePresence>
        {opened && <FileDialog key="file" file={opened} onClose={() => setOpened(null)} />}
      </AnimatePresence>
    </PanelSection>
  );
};
