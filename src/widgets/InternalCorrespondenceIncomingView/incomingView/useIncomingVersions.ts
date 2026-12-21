import { useMemo } from "react";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import {
  mapDocumentVersions,
  collectRevokedVersionIds,
} from "@widgets/CreateInternalCorrespondence/ui/createInternalCorrespondence/versionsLib";
import { STAMP_ATTR } from "@widgets/CreateInternalCorrespondence/lib/constants";
import { RegistryItem } from "./incomingViewModel";

export function useIncomingVersions(
  item: RegistryItem,
  workflowResponse: any,
  activeVersionId: number | string | null
) {
  const { data: versionsResponse, isLoading: loadingVersions } = useGetQuery({
    url: item?.id
      ? ApiRoutes.GET_INTERNAL_VERSIONS.replace(":id", String(item.id))
      : "",
    useToken: true,
    options: { enabled: !!item?.id, refetchOnWindowFocus: false },
  });

  const hasSignedWorkflowSignature = useMemo(() => {
    const wfSigs = workflowResponse?.data?.signatures || [];
    return wfSigs.some((sig: any) => sig.status === "signed");
  }, [workflowResponse]);

  const revokedVersionIds = useMemo(
    () => collectRevokedVersionIds(workflowResponse?.data?.signatures || []),
    [workflowResponse],
  );

  const docVersions = useMemo(
    () =>
      mapDocumentVersions({
        rawVersions: versionsResponse?.data?.versions || [],
        revokedVersionIds,
        hasSignedWorkflowSignature,
      }),
    [versionsResponse, revokedVersionIds, hasSignedWorkflowSignature],
  );

  const signedVersionId = useMemo(() => {
    if (!hasSignedWorkflowSignature) return null;
    const backendSigned = docVersions.find(
      (v: any) => v.is_current_signed && v.signature_state !== "revoked",
    );
    if (backendSigned) return backendSigned.id;
    const stamped = docVersions.filter(
      (v: any) =>
        v.signature_state !== "revoked" &&
        typeof v.content === "string" &&
        v.content.includes(STAMP_ATTR),
    );
    if (stamped.length) return stamped[stamped.length - 1].id;
    return null;
  }, [docVersions, hasSignedWorkflowSignature]);

  const latestVersion = useMemo(
    () => (docVersions.length > 0 ? docVersions[docVersions.length - 1] : null),
    [docVersions],
  );

  const activeVersion = useMemo(() => {
    if (activeVersionId != null) {
      const found = docVersions.find(
        (v: any) => String(v.id) === String(activeVersionId),
      );
      if (found) return found;
    }
    if (signedVersionId != null) {
      const signed = docVersions.find(
        (v: any) => String(v.id) === String(signedVersionId),
      );
      if (signed) return signed;
    }
    return latestVersion || null;
  }, [docVersions, activeVersionId, signedVersionId, latestVersion]);

  const documentBody = activeVersion?.content || item.body || "";

  const isResolvingBody = Boolean(item?.id && loadingVersions);

  return {
    docVersions,
    signedVersionId,
    activeVersion,
    documentBody,
    isResolvingBody,
  };
}
