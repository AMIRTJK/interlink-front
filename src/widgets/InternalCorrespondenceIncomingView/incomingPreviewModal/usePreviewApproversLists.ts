import { useMemo } from "react";
import {
  resolveApprovalVersionId,
  type ICorrespondenceApproval,
  type ICorrespondenceSignature,
} from "@entities/correspondence";
import { buildPreviewApproversList } from "./incomingPreviewModalLib";

interface IParams {
  signatures: ICorrespondenceSignature[];
  approvals: ICorrespondenceApproval[];
  activeVersionId: number | string | null | undefined;
  roleFilter: "all" | "signer" | "approver";
  panelSearch: string;
}

export function usePreviewApproversLists({
  signatures,
  approvals,
  activeVersionId,
  roleFilter,
  panelSearch,
}: IParams) {
  const previewApproversList = useMemo(() => {
    const filteredApprovals = activeVersionId
      ? approvals.filter((app) => {
          const vId = resolveApprovalVersionId(app);
          if (vId != null) {
            return String(vId) === String(activeVersionId);
          }
          return true;
        })
      : approvals;
    return buildPreviewApproversList(signatures, filteredApprovals);
  }, [signatures, approvals, activeVersionId]);

  const previewSigners = useMemo(
    () => previewApproversList.filter((a) => a.role === "Подписывающий"),
    [previewApproversList]
  );

  const previewApprovers = useMemo(
    () => previewApproversList.filter((a) => a.role === "Согласующий"),
    [previewApproversList]
  );

  const filteredSigners = useMemo(() => {
    if (roleFilter === "approver") return [];
    return previewSigners;
  }, [previewSigners, roleFilter]);

  const filteredApprovers = useMemo(() => {
    if (roleFilter === "signer") return [];
    if (!panelSearch.trim()) return previewApprovers;
    return previewApprovers.filter((a) =>
      a.name.toLowerCase().includes(panelSearch.toLowerCase())
    );
  }, [previewApprovers, panelSearch, roleFilter]);

  return {
    previewApproversList,
    previewSigners,
    previewApprovers,
    filteredSigners,
    filteredApprovers,
  };
}
