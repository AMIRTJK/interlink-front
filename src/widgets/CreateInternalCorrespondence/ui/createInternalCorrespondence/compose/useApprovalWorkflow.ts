import { useMemo, useState } from "react";

import {
  buildApprovalVersionWarning,
  correspondencePermissionsKey,
  type ICorrespondenceApproval,
} from "@entities/correspondence";
import { ApiRoutes } from "@shared/api";
import { useMutationQuery } from "@shared/lib";

import type { RecipientOption } from "../../../types";

import type { TActiveVersion } from "./useActiveVersion";
import type { TDocumentAccess } from "./useDocumentAccess";
import type { TDocumentData } from "./useDocumentData";
import type { TSigningState } from "./useSigningState";

type TParams = { id?: string | number } & Pick<
  TSigningState,
  "approvers" | "setApprovers"
> &
  Pick<TActiveVersion, "approvalVersionSummary"> &
  Pick<TDocumentAccess, "currentUserId" | "canApproveDocument"> &
  Pick<TDocumentData, "allVersions">;

interface IApprovalConfirmRequest {
  approvalRecordId: string;
  status: string;
  note: string | null;
  version_id: number | string;
}

/** Запись согласования приходит в `data` либо в `item`. */
interface IApprovalConfirmResponse {
  data?: ICorrespondenceApproval;
  item?: ICorrespondenceApproval;
}

/** Согласование версии текущим пользователем и список согласующих. */
export const useApprovalWorkflow = ({
  id,
  approvers,
  setApprovers,
  approvalVersionSummary,
  currentUserId,
  canApproveDocument,
  allVersions,
}: TParams) => {
  const { mutate: approvalsConfirm } = useMutationQuery<
    IApprovalConfirmRequest,
    IApprovalConfirmResponse
  >({
    url: (req) =>
      ApiRoutes.INTERNAL_APPROVALS_CONFIRM?.replace(
        ":id",
        String(req.approvalRecordId),
      ),
    method: "PATCH",
    messages: {
      success: "Решение по согласованию сохранено",
      invalidate: [
        ApiRoutes.INTERNAL_GET_WORKFLOW?.replace(":id", String(id || "")),
        ApiRoutes.GET_INTERNAL_BY_ID?.replace(":id", String(id || "")),
        correspondencePermissionsKey(String(id || "")),
      ],
    },
    queryOptions: {
      onSuccess: (res: IApprovalConfirmResponse | undefined, req) => {
        const item = res?.data || res?.item;
        setApprovers((prev) =>
          prev.map((a) =>
            a.approvalRecordId === req.approvalRecordId
              ? {
                  ...a,
                  approved: (item?.status || req.status) === "approved",
                  status: item?.status || req.status,
                  note: item?.note !== undefined ? item.note : req.note,
                  comment: item?.note !== undefined ? (item.note || "") : a.comment,
                  decided_at: item?.decided_at || new Date().toISOString(),
                  versionId: item?.version_id ?? req.version_id ?? null,
                  versionLabel: item?.version_number || item?.version
                    ? `Версия ${item.version_number || item.version}`
                    : a.versionLabel,
                  dsApplied: (item?.status || req.status) === "approved",
                  dsLoading: false,
                }
              : a,
          ),
        );
      },
      onError: (_, req) => {
        setApprovers((prev) =>
          prev.map((a) =>
            a.approvalRecordId === req.approvalRecordId
              ? { ...a, dsLoading: false }
              : a,
          ),
        );
      },
    },
  });

  const [approvingVersionId, setApprovingVersionId] = useState<
    number | string | null
  >(null);

  const [pendingApprovalVersion, setPendingApprovalVersion] = useState<{
    id: number | string;
    versionNumber?: number | string;
  } | null>(null);

  const pendingApprovalVersionWarning = useMemo(() => {
    if (!pendingApprovalVersion) return null;
    return buildApprovalVersionWarning(
      approvalVersionSummary,
      pendingApprovalVersion.id,
      pendingApprovalVersion.versionNumber
        ? `Версия ${pendingApprovalVersion.versionNumber}`
        : null,
    );
  }, [approvalVersionSummary, pendingApprovalVersion]);

  const myApproverRecord = useMemo(() => {
    if (!currentUserId) return null;
    return (
      approvers.find(
        (a) =>
          String(a.id) === String(currentUserId) &&
          Boolean(a.approvalRecordId || a.isInvited),
      ) ?? null
    );
  }, [approvers, currentUserId]);

  const handleApproveVersion = (versionId: number | string) => {
    if (!canApproveDocument) return;
    const recordId = myApproverRecord?.approvalRecordId;
    if (!recordId) return;

    const targetVer = allVersions.find(
      (v) => String(v.id) === String(versionId),
    );
    setPendingApprovalVersion({
      id: versionId,
      versionNumber: targetVer?.versionNumber,
    });
  };

  const handleConfirmApproval = (comment: string) => {
    if (!canApproveDocument || !pendingApprovalVersion) return;
    const recordId = myApproverRecord?.approvalRecordId;
    if (!recordId) return;

    const versionId = pendingApprovalVersion.id;
    setApprovingVersionId(versionId);

    const rawNote = comment?.trim();
    const note = rawNote && rawNote.length > 0 ? rawNote : null;

    setApprovers((prev) =>
      prev.map((a) =>
        a.approvalRecordId === recordId ? { ...a, dsLoading: true } : a,
      ),
    );

    approvalsConfirm(
      {
        approvalRecordId: recordId,
        status: "approved",
        note,
        version_id: versionId,
      },
      {
        onSuccess: () => {
          setPendingApprovalVersion(null);
        },
        onSettled: () => {
          setApprovingVersionId(null);
        },
      },
    );
  };

  const addApprover = (r: RecipientOption) => {
    setApprovers((prev) => [
      ...prev,
      {
        id: r.id,
        approvalRecordId: undefined,
        name: r.name,
        role: r.org,
        initials: r.initials,
        color: "bg-slate-100 text-slate-700 dark:bg-th-high dark:text-slate-200",
        approved: false,
        approving: false,
        comment: "",
        showCommentInput: false,
        dsApplied: false,
        dsLoading: false,
        versionId: null,
        versionLabel: null,
      },
    ]);
  };

  return {
    approvingVersionId,
    pendingApprovalVersion,
    setPendingApprovalVersion,
    pendingApprovalVersionWarning,
    myApproverRecord,
    handleApproveVersion,
    handleConfirmApproval,
    addApprover,
  };
};
