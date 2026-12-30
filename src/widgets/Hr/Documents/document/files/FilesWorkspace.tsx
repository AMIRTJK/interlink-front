import { useState } from "react";
import { Paperclip } from "lucide-react";
import { cn } from "@shared/lib";
import { NoBackendNote } from "../../../common";
import { formatDate } from "../../../EmployeePage/lib";
import { PANEL_CLASS } from "../../../EmployeePage/model";
import type { IDocumentFile, ILocalDocument } from "../../model";
import { DocumentHeader } from "../ui/DocumentHeader";
import { LocalExpiry } from "../ui/LocalExpiry";
import { StatusChip } from "../ui/StatusChip";
import { useFolderBack } from "../useFolderLink";
import { EmptyFiles } from "./EmptyFiles";
import { FileList } from "./FileList";
import { LocalFilePreview } from "./LocalFilePreview";
import { PreviewMessage } from "./PreviewMessage";
import { UploadButton } from "./UploadButton";
import { useFileDrop } from "./useFileDrop";
import { useFileUploads } from "./useFileUploads";

interface IProps {
  document: ILocalDocument;
  employeeName: string;
}

/** Документ из сканов: список файлов слева, просмотр выбранного справа. */
export const FilesWorkspace = ({ document, employeeName }: IProps) => {
  const { files } = document;
  const back = useFolderBack(document.employeeId);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const uploads = useFileUploads(document, setSelectedId);
  const { isOver, dropProps } = useFileDrop(uploads.canAdd, uploads.add);

  const selected = files.find(({ id }) => id === selectedId) ?? files[0];
  const isEmpty = files.length === 0 && uploads.uploads.length === 0;

  const handleRemoving = (file: IDocumentFile) => {
    if (file.id !== selected?.id) return;
    const index = files.findIndex(({ id }) => id === file.id);
    setSelectedId((files[index + 1] ?? files[index - 1])?.id ?? null);
  };

  return (
    <div className="mx-auto w-full max-w-[1230px] space-y-4 py-2">
      <DocumentHeader
        back={back}
        eyebrow="Файлы документа"
        title={document.title}
        details={[document.number, employeeName, formatDate(document.createdAt)]}
        chips={document.status && <StatusChip status={document.status} />}
      />
      <NoBackendNote>
        Файлы хранятся только в этом браузере и не видны другим сотрудникам.
      </NoBackendNote>

      <section
        {...dropProps}
        aria-label="Сканы и файлы"
        className={cn(
          PANEL_CLASS,
          "space-y-4 p-4 shadow-sm sm:p-6",
          isOver && "outline-2 outline-dashed outline-th-accent-500",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
            <Paperclip
              size={16}
              className="text-th-accent-600 dark:text-th-accent-400"
              aria-hidden
            />
            Сканы и файлы
            <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300">
              {files.length}
            </span>
          </h2>
          <LocalExpiry document={document} />
        </div>

        {isEmpty ? (
          <EmptyFiles uploads={uploads} />
        ) : (
          <div className="grid gap-4 lg:grid-cols-[270px_minmax(0,1fr)]">
            <div className="min-w-0 space-y-3">
              <FileList
                document={document}
                uploads={uploads}
                selectedId={selected?.id ?? null}
                onOpen={({ id }) => setSelectedId(id)}
                onRemoving={handleRemoving}
              />
              <UploadButton uploads={uploads} />
            </div>
            <div className="h-[70dvh] min-h-80 min-w-0 rounded-2xl bg-slate-500/5 p-3 dark:bg-th-deep/40">
              {selected ? (
                <LocalFilePreview key={selected.id} file={selected} />
              ) : (
                <PreviewMessage text="Файл появится здесь после загрузки." />
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
