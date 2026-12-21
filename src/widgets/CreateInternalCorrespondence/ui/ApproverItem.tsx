import React from "react";
import { X, Send } from "lucide-react";
import { ApprovalVersionBadge } from "@entities/correspondence";
import { cn } from "@shared/lib";
import { If } from "@shared/ui";
import {
  buildFallbackCertSerial,
  buildFallbackCertValidity,
  formatDSStampDate,
} from "../lib/utils";
import type { Approver } from "../types";
import { DSStampPreview } from "./DSStampPreview";

interface IProps {
  approver: Approver;
  idx: number;
  docId?: string | number;
  isApproverInviting: boolean;
  inviteApprover: (vars: { docId: string | number; users: number[] }) => void;
  onRemoveApprover: (id: string) => void;
  /** Версия, открытая в редакторе: с ней сравнивается версия решения. */
  activeVersionId?: string | number | null;
}

export const ApproverItem = ({
  approver,
  idx,
  docId,
  isApproverInviting,
  inviteApprover,
  onRemoveApprover,
  activeVersionId,
}: IProps) => {
  const isVersionMismatch =
    approver.versionId != null &&
    activeVersionId != null &&
    String(approver.versionId) !== String(activeVersionId);

  return (
    <div
      className={cn(
        "rounded-xl border transition-all overflow-hidden flex flex-col",
        approver.approved
          ? "border-emerald-100 bg-emerald-50/40 dark:bg-emerald-900/35 dark:border-emerald-800/50"
          : "border-slate-100 bg-slate-50/40 dark:border-th-high dark:bg-th-base/40",
      )}
    >
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <span className="text-xs font-bold text-slate-300 w-4 flex-shrink-0">
          {idx + 1}
        </span>
        <div
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
            approver.color,
          )}
        >
          {approver.initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-slate-900 break-words dark:text-slate-100">
            {approver.name}
          </p>
          <p className="text-[10px] text-slate-500 break-words dark:text-slate-400">
            {approver.role}
          </p>
          <If is={Boolean(approver.approved && approver.versionLabel)}>
            <div className="mt-1">
              <ApprovalVersionBadge
                label={approver.versionLabel ?? null}
                isMismatch={isVersionMismatch}
              />
            </div>
          </If>
        </div>
        <If is={!approver.approved && !approver.isInvited}>
          <button
            aria-label="Убрать согласующего"
            onClick={() => onRemoveApprover(approver.id)}
            className="text-slate-300 hover:text-rose-400 transition-colors ml-1 flex-shrink-0"
          >
            <X size={13} />
          </button>
        </If>
      </div>

      <If is={!approver.isInvited && !!docId}>
        <div className="flex items-center justify-end gap-1.5 px-3 pb-2.5 pt-1.5 border-t border-slate-100/60 flex-shrink-0 dark:border-th-high/60">
          <button
            onClick={() =>
              inviteApprover({
                docId: docId!,
                users: [Number(approver.id)],
              })
            }
            disabled={isApproverInviting}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-all border bg-th-accent-50 border-th-accent-200 text-th-accent-700 hover:bg-th-accent-100 dark:bg-th-accent-900/35 dark:text-th-accent-400 dark:border-th-accent-800/50"
          >
            <Send size={11} />
            <span>
              {isApproverInviting ? "..." : "Пригласить"}
            </span>
          </button>
        </div>
      </If>

      <If is={Boolean(approver.note || (approver.approved && approver.comment))}>
        <div className="px-3 py-2 bg-amber-50/70 border-t border-amber-100/80 text-[11px] text-slate-700 dark:bg-amber-900/35 dark:border-amber-800/50 dark:text-slate-200">
          <span className="font-semibold block text-[10px] text-amber-800 mb-0.5">
            💬 Комментарий:
          </span>
          <p className="whitespace-pre-wrap leading-relaxed">
            {approver.note || approver.comment}
          </p>
          <If is={Boolean(approver.decided_at)}>
            <span className="text-[9px] text-slate-400 block mt-1">
              Решение принято: {new Date(approver.decided_at!).toLocaleString("ru-RU")}
            </span>
          </If>
        </div>
      </If>

      <If is={approver.dsApplied}>
        <div
          className={cn(
            "px-3 py-2 border-t",
            approver.approved
              ? "border-emerald-100 bg-emerald-50/60 dark:bg-emerald-900/35 dark:border-emerald-800/50"
              : "border-purple-100 bg-purple-50/40 dark:bg-purple-900/35 dark:border-purple-800/50",
          )}
        >
          <DSStampPreview
            name={approver.name}
            certSerial={
              approver.certSerial ||
              buildFallbackCertSerial(approver.initials, approver.id)
            }
            signedAt={formatDSStampDate(approver.decided_at)}
            validUntil={
              approver.validUntil ||
              buildFallbackCertValidity(approver.decided_at)
            }
          />
        </div>
      </If>
    </div>
  );
};
