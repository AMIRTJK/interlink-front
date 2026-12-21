import { useEffect, useMemo, useState } from "react";
import type { Location } from "react-router-dom";

import {
  buildApprovalVersionWarning,
  extractApprovalVersionSummary,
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
  if (navState.targetVersionId) {
    return Number(navState.targetVersionId);
  }
  if (navState.targetVersionNum && allVersions.length > 0) {
    const found = allVersions.find((v) => {
      const candidate = v as {
        id: string | number;
        version?: string | number;
        number?: string | number;
      };
      return (
        String(candidate.version || candidate.number) ===
        String(navState.targetVersionNum)
      );
    });
    if (found) return found.id;
  }
  return null;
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
  const navState = location.state as INavVersionsState | undefined;
  const initialActiveVersion =
    resolveNavTargetVersionId(navState, allVersions) ??
    (signedVersionId ||
      (allVersions.length > 0 ? allVersions[allVersions.length - 1].id : null));
  const [activeVersionId, setActiveVersionId] = useState<
    string | number | null
  >(initialActiveVersion);
  const [prevNavSync, setPrevNavSync] = useState({
    locationState: location.state,
    allVersions,
  });

  if (
    prevNavSync.locationState !== location.state ||
    prevNavSync.allVersions !== allVersions
  ) {
    setPrevNavSync({ locationState: location.state, allVersions });
    const targetVersionId = resolveNavTargetVersionId(navState, allVersions);
    if (targetVersionId !== null) {
      setActiveVersionId(targetVersionId);
    }
  }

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
      allVersions.find((v: any) => v.id === activeVersionId) ||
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
