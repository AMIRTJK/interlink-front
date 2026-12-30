import { useContext } from "react";
import { cn } from "@shared/lib";
import type { TDocumentStatus } from "../../model";
import { SheetStoreContext } from "../../store";
import { CHIP_CLASS } from "../model";

export const StatusChip = ({ status }: { status: TDocumentStatus }) => {
  const { label, chip } = useContext(SheetStoreContext).statusMeta[status];
  return <span className={cn(CHIP_CLASS, chip)}>{label}</span>;
};
