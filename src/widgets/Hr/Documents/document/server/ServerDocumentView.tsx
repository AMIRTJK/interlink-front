import { useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import type { IHrDocument } from "@entities/hr";
import { cn } from "@shared/lib";
import { downloadHrDocument } from "../../../EmployeePage/api/downloadHrDocument";
import {
  formatDay,
  getDocumentStatus,
  getExpiryWarning,
} from "../../../EmployeePage/documentModel";
import { PANEL_CLASS } from "../../../EmployeePage/model";
import { PRIMARY_BUTTON_CLASS } from "../../../Settings/common";
import type { IDocumentItem } from "../../model";
import { FilePreview } from "../files/FilePreview";
import { CHIP_CLASS } from "../model";
import { useFolderBack } from "../useFolderLink";
import { DocumentHeader } from "../ui/DocumentHeader";
import { ServerFacts } from "./ServerFacts";
import { useServerFile } from "./useServerFile";

interface IProps {
  item: IDocumentItem;
  file: IHrDocument;
  employeeName: string;
}

export const ServerDocumentView = ({ item, file, employeeName }: IProps) => {
  const back = useFolderBack(item.employeeId);
  const [isDownloading, setIsDownloading] = useState(false);
  const { data: blob, isFetching, refetch } = useServerFile(file);
  const status = file.status ? getDocumentStatus(file.status) : null;
  const warning = item.status === "cancelled" ? null : getExpiryWarning(item.expiresAt);
  const ownerName = employeeName || (file.employee?.full_name ?? "");

  const handleDownload = async () => {
    setIsDownloading(true);
    await downloadHrDocument(file);
    setIsDownloading(false);
  };

  return (
    <div className="mx-auto w-full max-w-[1230px] space-y-4 py-2">
      <DocumentHeader
        back={back}
        eyebrow="Документ"
        title={item.title}
        details={[item.number, ownerName, formatDay(item.issuedAt)]}
        chips={
          <>
            {status && <span className={cn(CHIP_CLASS, status.chip)}>{status.label}</span>}
            {warning && <span className={cn(CHIP_CLASS, warning.chip)}>{warning.label}</span>}
          </>
        }
        actions={
          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={isDownloading}
            className={cn(PRIMARY_BUTTON_CLASS, "self-start xl:self-center")}
          >
            {isDownloading ? (
              <LoaderCircle
                size={15}
                className="animate-spin motion-reduce:animate-none"
                aria-hidden
              />
            ) : (
              <Download size={15} aria-hidden />
            )}
            Скачать
          </button>
        }
      />
      <section
        aria-label="Файл документа"
        className={cn(
          PANEL_CLASS,
          "grid gap-5 p-4 shadow-sm sm:p-6 lg:grid-cols-[290px_minmax(0,1fr)]",
        )}
      >
        <ServerFacts item={item} file={file} />
        <div className="h-[70dvh] min-h-80 min-w-0 rounded-2xl bg-slate-500/5 p-3 dark:bg-th-deep/40">
          <FilePreview
            name={file.original_name ?? ""}
            mime={file.mime ?? ""}
            blob={blob}
            isLoading={isFetching && !blob}
            onRetry={() => void refetch()}
          />
        </div>
      </section>
    </div>
  );
};
