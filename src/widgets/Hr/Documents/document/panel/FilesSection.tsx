import { useContext, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Paperclip } from "lucide-react";
import type { IDocumentFile, ISheetRecord } from "../../model";
import { SheetStoreContext } from "../../store";
import { FileDialog } from "../files/FileDialog";
import { FileList } from "../files/FileList";
import { UploadButton } from "../files/UploadButton";
import type { TFileUploads } from "../files/useFileUploads";
import { PanelSection, SectionCount } from "./PanelSection";

interface IProps {
  document: ISheetRecord;
  uploads: TFileUploads;
}

export const FilesSection = ({ document, uploads }: IProps) => {
  const { texts } = useContext(SheetStoreContext);
  const [opened, setOpened] = useState<IDocumentFile | null>(null);
  const isEmpty = document.files.length === 0 && uploads.uploads.length === 0;
  return (
    <PanelSection
      title={texts.filesTitle}
      icon={Paperclip}
      extra={<SectionCount count={document.files.length} />}
    >
      {isEmpty && (
        <p className="rounded-2xl border border-dashed border-zinc-300 p-4 text-center text-xs leading-5 text-slate-600 dark:border-th-higher dark:text-slate-300">
          {texts.filesEmpty}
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
