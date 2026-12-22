import { useEffect, useMemo, useState } from "react";
import type { Location } from "react-router-dom";

import {
  buildApprovalVersionWarning,
  extractApprovalVersionSummary,
  isSameVersionNumber,
} from "@entities/correspondence";

import type { TDocumentData } from "./useDocumentData";
import type { TSideModes } from "./useSideModes";
import type { TSidePanelsState } from "./useSidePanelsState";
import type { TSigningState } from "./useSigningState";

type TParams = { location: Pick<Location, "state"> } & Pick<
  TDocumentData,
  "allVersions" | "signedVersionId" | "signedVersionObj" | "rawWorkflowData"
> &
  Pick<TSideModes, "showVersionCompareSides"> &
  Pick<TSigningState, "approvers"> &
  Pick<
    TSidePanelsState,
    | "setVersionsOpen"
    | "setApproversOpen"
    | "setSignerOpen"
    | "setIncomingOpen"
    | "setAttachmentsOpen"
    | "setCommentsOpen"
  >;

interface INavVersionsState {
  openVersions?: boolean;
  targetVersionId?: number | string;
  targetVersionNum?: string;
}

const resolveNavTargetVersionId = (
  navState: INavVersionsState | undefined,
  allVersions: TDocumentData["allVersions"],
): string | number | null => {
  if (!navState?.openVersions) return null;
  const { targetVersionId, targetVersionNum } = navState;
  const target =
    (targetVersionId &&
      allVersions.find((v) => String(v.id) === String(targetVersionId))) ||
    allVersions.find((v) => isSameVersionNumber(v.versionNumber, targetVersionNum));
  return target?.id ?? null;
};

/**
 * Версия, открытая в редакторе: выбор, последняя версия, предупреждение о
 * версии согласования и переход к версии из navigate state.
 */
export const useActiveVersion = ({
  location,
  allVersions,
  signedVersionId,
  signedVersionObj,
  rawWorkflowData,
  showVersionCompareSides,
  approvers,
  setVersionsOpen,
  setApproversOpen,
  setSignerOpen,
  setIncomingOpen,
  setAttachmentsOpen,
  setCommentsOpen,
}: TParams) => {
  const navTargetVersionId = resolveNavTargetVersionId(
    location.state as INavVersionsState | undefined,
    allVersions,
  );
  const initialActiveVersion =
    navTargetVersionId ??
    (signedVersionId ||
      (allVersions[allVersions.length - 1]?.id ?? null));
  const [activeVersionId, setActiveVersionId] = useState<
    string | number | null
  >(initialActiveVersion);

  const latestVersion = useMemo(
    () => (allVersions.length > 0 ? allVersions[allVersions.length - 1] : null),
    [allVersions],
  );
  const latestVersionId = latestVersion ? latestVersion.id : null;
  // В режиме сравнения версий выбор предыдущей версии влияет только на ЛЕВЫЙ
  // холст (versionCompareSheets). Правый холст всегда держит последнюю версию
  // (см. эффект синхронизации editorRef ниже) и должен оставаться активным для
  // редактирования/сохранения, поэтому здесь «старая версия» не считается
  // выбранной. Блокировка подписанного документа остаётся через isSigned.
  const isOldVersionSelected =
    !showVersionCompareSides &&
    activeVersionId !== null &&
    activeVersionId !== latestVersionId;

  const activeVersion = useMemo(
    () =>
      allVersions.find((v) => v.id === activeVersionId) ||
      signedVersionObj ||
      latestVersion ||
      null,
    [allVersions, activeVersionId, signedVersionObj, latestVersion],
  );

  const approvalVersionSummary = useMemo(
    () => extractApprovalVersionSummary(rawWorkflowData),
    [rawWorkflowData],
  );

  // Версия, открытая в редакторе, — та, которую согласующий видит и одобряет.
  const approvalVersionWarning = useMemo(
    () =>
      buildApprovalVersionWarning(
        approvalVersionSummary,
        activeVersion?.id ?? null,
        activeVersion?.versionNumber
          ? `Версия ${activeVersion.versionNumber}`
          : null,
      ),
    [approvalVersionSummary, activeVersion],
  );

  // Список согласующих, привязанный к текущей активной версии документа
  const currentVersionApprovers = useMemo(() => {
    if (!activeVersionId) return approvers;
    return approvers.filter((a) => {
      if (a.versionId != null) {
        return String(a.versionId) === String(activeVersionId);
      }
      if (allVersions.length <= 1) return true;
      if (latestVersionId != null && String(activeVersionId) === String(latestVersionId)) {
        return true;
      }
      return false;
    });
  }, [approvers, activeVersionId, allVersions.length, latestVersionId]);

  useEffect(() => {
    const state = location.state as INavVersionsState | undefined;
    if (!state?.openVersions) return;

    setVersionsOpen(true);
    setApproversOpen(false);
    setSignerOpen(false);
    setIncomingOpen(false);
    setAttachmentsOpen(false);
    setCommentsOpen(false);
  }, [
    location.state,
    setVersionsOpen,
    setApproversOpen,
    setSignerOpen,
    setIncomingOpen,
    setAttachmentsOpen,
    setCommentsOpen,
  ]);

  return {
    navTargetVersionId,
    activeVersionId,
    setActiveVersionId,
    latestVersion,
    latestVersionId,
    isOldVersionSelected,
    activeVersion,
    approvalVersionSummary,
    approvalVersionWarning,
    currentVersionApprovers,
  };
};

export type TActiveVersion = ReturnType<typeof useActiveVersion>;
