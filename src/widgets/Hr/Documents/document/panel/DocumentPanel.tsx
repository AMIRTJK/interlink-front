import { cn } from "@shared/lib";
import type { IDocumentContent } from "../../model";
import type { TFileUploads } from "../files/useFileUploads";
import { FilesSection } from "./FilesSection";
import { StatusSection, type IStatusProps } from "./StatusSection";
import { VersionsSection } from "./VersionsSection";

interface IProps extends IStatusProps {
  uploads: TFileUploads;
  /** Панель над листом или под ним: разделы встают в ряд. */
  isWide: boolean;
  onRestore: (content: IDocumentContent) => void;
}

const DIVIDER_CLASS = "h-px bg-zinc-200 dark:bg-th-high/70";

export const DocumentPanel = ({ uploads, isWide, onRestore, ...statusProps }: IProps) => (
  <div className={cn("grid gap-5", isWide && "md:grid-cols-3 md:gap-8")}>
    <StatusSection {...statusProps} />
    <div className={cn(DIVIDER_CLASS, isWide && "md:hidden")} />
    <FilesSection document={statusProps.document} uploads={uploads} />
    <div className={cn(DIVIDER_CLASS, isWide && "md:hidden")} />
    <VersionsSection
      documentId={statusProps.document.id}
      canRestore={statusProps.status === "draft"}
      onRestore={onRestore}
    />
  </div>
);
