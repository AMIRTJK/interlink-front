import { useContext, useState, type ReactNode } from "react";
import { AnimatePresence } from "framer-motion";
import { FileText } from "lucide-react";
import { cn } from "@shared/lib";
import { toast } from "@shared/lib/toast";
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from "../../../Settings/common";
import {
  STATUS_TRANSITIONS,
  type ISheetRecord,
  type TDocumentStatus,
} from "../../model";
import { SheetStoreContext } from "../../store";
import type { IMoveDetails } from "../sheet/useSheetDocument";
import { StatusChip } from "../ui/StatusChip";
import { CancelDialog } from "./CancelDialog";
import { PanelSection } from "./PanelSection";
import { SignDialog } from "./SignDialog";
import { WorkLog } from "./WorkLog";

export interface IStatusProps {
  document: ISheetRecord;
  status: TDocumentStatus;
  isDirty: boolean;
  isBusy: boolean;
  /** `false` — не получилось, причину уже показал тост. */
  onMove: (status: TDocumentStatus, details?: IMoveDetails) => Promise<boolean>;
  /** Своё у раздела: срок документа, исполнение приказа. */
  extra?: ReactNode;
}

const LOOK_CLASS = {
  primary: PRIMARY_BUTTON_CLASS,
  secondary: cn(SECONDARY_BUTTON_CLASS, "h-9 text-[13px]"),
  danger:
    "inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-[13px] font-medium text-rose-600 outline-rose-500 transition-colors hover:bg-rose-500/10 focus-visible:outline-2 disabled:cursor-default dark:text-rose-400",
};

export const StatusSection = ({ document, status, isDirty, isBusy, onMove, extra }: IStatusProps) => {
  const { statusMeta, statusActions, texts } = useContext(SheetStoreContext);
  const [asked, setAsked] = useState<"signed" | "cancelled" | null>(null);

  const move = async (target: TDocumentStatus, details?: IMoveDetails) => {
    const isMoved = await onMove(target, details);
    setAsked(null);
    if (isMoved) toast.success(statusActions[target].success);
  };

  const handleClick = (target: TDocumentStatus) => {
    if (target === "signed" || target === "cancelled") setAsked(target);
    else void move(target);
  };

  return (
    <PanelSection title={texts.statusTitle} icon={FileText} extra={<StatusChip status={status} />}>
      <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
        {statusMeta[status].hint}
      </p>
      {STATUS_TRANSITIONS[status].length > 0 && (
        <div className="flex flex-col gap-2">
          {STATUS_TRANSITIONS[status].map((target) => {
            const { label, icon: Icon, look } = statusActions[target];
            return (
              <button
                key={target}
                type="button"
                onClick={() => handleClick(target)}
                disabled={isBusy}
                className={cn(LOOK_CLASS[look], "w-full disabled:opacity-50")}
              >
                <Icon size={15} aria-hidden /> {label}
              </button>
            );
          })}
        </div>
      )}
      {isDirty && status === "draft" && (
        <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
          Несохранённые изменения перед сменой статуса запишутся новой версией.
        </p>
      )}
      {extra}
      <WorkLog history={document.history} />

      <AnimatePresence>
        {asked === "signed" && (
          <SignDialog
            key="signed"
            isBusy={isBusy}
            onConfirm={(signing) => void move("signed", signing)}
            onClose={() => setAsked(null)}
          />
        )}
        {asked === "cancelled" && (
          <CancelDialog
            key="cancelled"
            isBusy={isBusy}
            onConfirm={(reason) => void move("cancelled", { reason })}
            onClose={() => setAsked(null)}
          />
        )}
      </AnimatePresence>
    </PanelSection>
  );
};
