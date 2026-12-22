import React from "react";
import { Check, Clock, Shield, Undo } from "lucide-react";
import { cn } from "@shared/lib";
import { If, Tooltip } from "@shared/ui";
import type { TDocumentVersion } from "@entities/correspondence";

interface IProps {
  version: TDocumentVersion;
  activeVersionId: number | string | null;
  latestVersionId?: number | string | null;
  showVersionCompareSides?: boolean;
  signedVersionId: number | string | null;
  isSelectingVersion: boolean;
  isSigned: boolean | undefined;
  onSelectVersion: (content: string, id: number | string) => void;
  onSetVersionForSign: (id: number | string) => void;
  onApproveVersion?: (versionId: number | string) => void;
  canApprove?: boolean;
  isApproving?: boolean;
}

export const VersionItem = ({
  version,
  activeVersionId,
  latestVersionId,
  showVersionCompareSides = false,
  signedVersionId,
  isSelectingVersion,
  isSigned,
  onSelectVersion,
  onSetVersionForSign,
  onApproveVersion,
  canApprove = false,
  isApproving = false,
}: IProps) => {
  const isDocumentSigned = isSigned || Boolean(signedVersionId);
  const isRevoked = version.signature_state === "revoked";
  const isLatestVersion =
    latestVersionId != null && String(version.id) === String(latestVersionId);
  const isViewSelectDisabled = showVersionCompareSides && isLatestVersion;
  const isCurrentActive =
    (showVersionCompareSides ? !isLatestVersion : true) &&
    version.id === activeVersionId;
  const isSignedVersion = !isRevoked && version.id === signedVersionId;

  return (
    <Tooltip
      title={
        isViewSelectDisabled
          ? "Актуальная версия всегда отображается на основном холсте"
          : undefined
      }
    >
      <div
        onClick={() =>
          !isViewSelectDisabled && onSelectVersion(version.content, version.id)
        }
        className={cn(
          "flex flex-col p-3 rounded-xl border transition-all group text-xs gap-2",
          isViewSelectDisabled ? "cursor-default" : "cursor-pointer",
          isSignedVersion
            ? "bg-emerald-50/60 border-emerald-400 shadow-sm ring-1 ring-emerald-200 dark:bg-emerald-900/35"
            : isRevoked
              ? "bg-rose-50/40 border-rose-200 hover:bg-rose-50 hover:border-rose-300 dark:bg-rose-900/35 dark:border-rose-800/50"
              : isCurrentActive
                ? "bg-th-accent-50/50 border-th-accent-500 shadow-sm dark:bg-th-accent-900/35"
                : "bg-slate-50/40 border-slate-100 hover:bg-slate-50 hover:border-slate-200 dark:bg-th-base/40 dark:border-th-high dark:hover:bg-th-high dark:hover:border-th-high",
        )}
      >
        <div className="flex items-start justify-between gap-3 w-full">
          <div
            className={cn(
              "w-7 h-7 rounded-full font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5 border border-white shadow-sm",
              isSignedVersion
                ? "bg-emerald-500 text-white"
                : isRevoked
                  ? "bg-rose-100 text-rose-600 dark:bg-rose-900/35 dark:text-rose-400 dark:border-rose-800/50"
                  : "bg-slate-200 text-slate-600 dark:bg-th-higher dark:text-slate-300",
            )}
          >
            <If is={isSignedVersion}>
              <Check size={14} />
            </If>
            <If is={isRevoked}>
              <Undo size={12} />
            </If>
            <If is={!isSignedVersion && !isRevoked}>
              {version.author.initials}
            </If>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  "font-bold",
                  isSignedVersion
                    ? "text-emerald-700"
                    : isRevoked
                      ? "text-rose-700"
                      : isCurrentActive
                        ? "text-th-accent-600"
                        : "text-slate-700 dark:text-slate-200",
                )}
              >
                Версия {version.versionNumber}
              </span>
              <If is={isLatestVersion && !isDocumentSigned}>
                <span className="px-1.5 py-0.5 bg-th-accent-50 text-th-accent-600 font-medium rounded text-[9px] border border-th-accent-100 whitespace-nowrap shrink-0 dark:bg-th-accent-900/35 dark:text-th-accent-400 dark:border-th-accent-800/50">
                  Актуальная
                </span>
              </If>
              <If is={isSignedVersion}>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-emerald-500 text-white font-semibold rounded text-[9px] whitespace-nowrap shrink-0">
                  <Shield size={9} />
                  Подписано
                </span>
              </If>
              <If is={isRevoked}>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-rose-50 text-rose-600 font-semibold rounded text-[9px] border border-rose-200 whitespace-nowrap shrink-0 dark:bg-rose-900/35 dark:text-rose-400 dark:border-rose-800/50">
                  <Undo size={9} />
                  Подпись отменена
                </span>
              </If>
              <If is={!isSignedVersion && !isRevoked && version.is_selected && !isDocumentSigned}>
                <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-600 font-medium rounded text-[9px] border border-emerald-100 whitespace-nowrap shrink-0 dark:bg-emerald-900/35 dark:text-emerald-400 dark:border-emerald-800/50">
                  Для подписи
                </span>
              </If>
            </div>

            <p className="text-[11px] text-slate-600 font-medium mt-0.5 truncate dark:text-slate-300">
              {version.author.name}
            </p>
            <p className="text-[10px] text-slate-400 truncate">
              {version.author.position} • {new Date(version.date).toLocaleString("ru-RU")}
            </p>
          </div>

          <div
            className="flex items-center gap-1.5 flex-shrink-0 mt-0.5"
            onClick={(e) => e.stopPropagation()}
          >
            <If is={!isDocumentSigned && !isSignedVersion && !isRevoked}>
              <input
                type="checkbox"
                id={`version-sign-${version.id}`}
                className="w-3.5 h-3.5 text-th-accent-600 border-slate-300 rounded focus:ring-th-accent-500 cursor-pointer dark:border-th-higher"
                checked={version.is_selected}
                disabled={isSelectingVersion || isSigned}
                onChange={() => onSetVersionForSign(version.id)}
              />
              <label
                htmlFor={`version-sign-${version.id}`}
                className="text-[10px] text-slate-400 select-none cursor-pointer group-hover:text-slate-500 dark:group-hover:text-slate-400"
              >
                Выбрать
              </label>
            </If>
          </div>
        </div>

        <If is={Boolean(canApprove && onApproveVersion && !isRevoked)}>
          <div className="flex items-center justify-end pt-2 border-t border-slate-100/80 w-full dark:border-th-high/80">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onApproveVersion?.(version.id);
              }}
              disabled={isApproving}
              className={cn(
                "flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all border cursor-pointer",
                isApproving
                  ? "bg-slate-100 text-slate-400 border-slate-200 cursor-wait dark:bg-th-high dark:border-th-high"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700 shadow-sm dark:bg-th-raised dark:border-th-high dark:text-slate-200",
              )}
            >
              <If is={isApproving}>
                <Clock size={11} className="animate-spin" />
                <span>Согласую...</span>
              </If>
              <If is={!isApproving}>
                <Check size={11} />
                <span>Согласовать</span>
              </If>
            </button>
          </div>
        </If>
      </div>
    </Tooltip>
  );
};
