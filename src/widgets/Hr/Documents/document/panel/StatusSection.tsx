import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { FileCheck2, FileText } from "lucide-react";
import { cn } from "@shared/lib";
import { toast } from "@shared/lib/toast";
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from "../../../Settings/common";
import {
  DOCUMENT_STATUS_META,
  STATUS_TRANSITIONS,
  type ILocalDocument,
  type TDocumentStatus,
} from "../../model";
import { ActionDialog } from "../ui/ActionDialog";
import { LocalExpiry } from "../ui/LocalExpiry";
import { StatusChip } from "../ui/StatusChip";
import { CancelDialog } from "./CancelDialog";
import { PanelSection } from "./PanelSection";
import { STATUS_ACTIONS } from "./statusActions";
import { WorkLog } from "./WorkLog";

export interface IStatusProps {
  document: ILocalDocument;
  status: TDocumentStatus;
  isDirty: boolean;
  isBusy: boolean;
  /** `false` — не получилось, причину уже показал тост. */
  onMove: (status: TDocumentStatus, reason?: string) => Promise<boolean>;
}

const LOOK_CLASS = {
  primary: PRIMARY_BUTTON_CLASS,
  secondary: cn(SECONDARY_BUTTON_CLASS, "h-9 text-[13px]"),
  danger:
    "inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-[13px] font-medium text-rose-600 outline-rose-500 transition-colors hover:bg-rose-500/10 focus-visible:outline-2 disabled:cursor-default dark:text-rose-400",
};

export const StatusSection = ({ document, status, isDirty, isBusy, onMove }: IStatusProps) => {
  const [asked, setAsked] = useState<"signed" | "cancelled" | null>(null);

  const move = async (target: TDocumentStatus, reason?: string) => {
    const isMoved = await onMove(target, reason);
    setAsked(null);
    if (isMoved) toast.success(STATUS_ACTIONS[target].success);
  };

  const handleClick = (target: TDocumentStatus) => {
    if (target === "signed" || target === "cancelled") setAsked(target);
    else void move(target);
  };

  return (
    <PanelSection title="Статус документа" icon={FileText} extra={<StatusChip status={status} />}>
      <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
        {DOCUMENT_STATUS_META[status].hint}
      </p>
      {STATUS_TRANSITIONS[status].length > 0 && (
        <div className="flex flex-col gap-2">
          {STATUS_TRANSITIONS[status].map((target) => {
            const { label, icon: Icon, look } = STATUS_ACTIONS[target];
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
      <LocalExpiry document={document} />
      <WorkLog history={document.history} />

      <AnimatePresence>
        {asked === "signed" && (
          <ActionDialog
            key="signed"
            title="Отметить подписание?"
            text="Это отметка о том, что документ подписан, а не электронная подпись. В ходе работы останутся ваше имя и дата, а изменить текст будет нельзя."
            confirmText="Отметить"
            icon={FileCheck2}
            isBusy={isBusy}
            onConfirm={() => void move("signed")}
            onClose={() => setAsked(null)}
          />
        )}
        {asked === "cancelled" && (
          <CancelDialog
            key="cancelled"
            isBusy={isBusy}
            onConfirm={(reason) => void move("cancelled", reason)}
            onClose={() => setAsked(null)}
          />
        )}
      </AnimatePresence>
    </PanelSection>
  );
};
