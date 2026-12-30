import { cn } from "@shared/lib";
import { DOCUMENT_STATUS_META, type TDocumentStatus } from "../../model";
import { CHIP_CLASS } from "../model";

export const StatusChip = ({ status }: { status: TDocumentStatus }) => {
  const { label, chip } = DOCUMENT_STATUS_META[status];
  return <span className={cn(CHIP_CLASS, chip)}>{label}</span>;
};
