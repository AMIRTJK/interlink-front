import { useMemo } from "react";

import { ApiRoutes } from "@shared/api";
import { useGetQuery } from "@shared/lib";

import {
  STAMP_ATTR,
  collectRevokedVersionIds,
  mapDocumentVersions,
  type ICorrespondenceStructureResponse,
  type ICorrespondenceVersionsResponse,
  type ICorrespondenceWorkflowResponse,
} from "@entities/correspondence";

interface IParams {
  id?: string | number;
}

/** Маршрут согласования, версии и структура связей сохранённого документа. */
export const useDocumentData = ({ id }: IParams) => {
  const { data: rawWorkflowData, refetch: refetchWorkflow } = useGetQuery<
    Record<string, unknown>,
    ICorrespondenceWorkflowResponse
  >({
    url: id ? ApiRoutes.INTERNAL_GET_WORKFLOW?.replace(":id", String(id)) : "",
    useToken: true,
    options: { enabled: !!id },
  });

  // Запрос списка версий документа
  const { data: versionsResponse, refetch: refetchVersions } = useGetQuery<
    Record<string, unknown>,
    ICorrespondenceVersionsResponse
  >({
    url: id ? ApiRoutes.GET_INTERNAL_VERSIONS.replace(":id", String(id)) : "",
    useToken: true,
    options: {
      enabled: !!id,
      refetchOnWindowFocus: false,
    },
  });

  const { data: rawStructureData } = useGetQuery<
    Record<string, unknown>,
    ICorrespondenceStructureResponse
  >({
    url: id ? ApiRoutes.GET_INTERNAL_STRUCTURE.replace(":id", String(id)) : "",
    useToken: true,
    options: {
      enabled: !!id,
      staleTime: 0,
      refetchOnWindowFocus: false,
    },
  });

  const relatedDocs = rawStructureData?.data?.related_documents || [];

  const hasSignedWorkflowSignature = useMemo(() => {
    const wfSigs = rawWorkflowData?.data?.signatures || [];
    return wfSigs.some((sig) => sig.status === "signed");
  }, [rawWorkflowData]);

  const revokedVersionIds = useMemo(
    () => collectRevokedVersionIds(rawWorkflowData?.data?.signatures || []),
    [rawWorkflowData],
  );

  // Массив всех версий с бэкенда
  const allVersions = useMemo(
    () =>
      mapDocumentVersions({
        rawVersions: versionsResponse?.data?.versions || [],
        revokedVersionIds,
      }),
    [versionsResponse, revokedVersionIds],
  );

  const signedVersionId = useMemo(() => {
    if (!hasSignedWorkflowSignature) return null;
    const backendSigned = allVersions.find(
      (v) => v.is_current_signed && v.signature_state !== "revoked",
    );
    if (backendSigned) return backendSigned.id;
    const stamped = allVersions.filter(
      (v) =>
        v.signature_state !== "revoked" &&
        typeof v.content === "string" &&
        v.content.includes(STAMP_ATTR),
    );
    if (stamped.length) return stamped[stamped.length - 1].id;
    return null;
  }, [allVersions, hasSignedWorkflowSignature]);

  const signedVersionObj = useMemo(
    () => (signedVersionId ? allVersions.find((v) => v.id === signedVersionId) : null),
    [allVersions, signedVersionId],
  );

  return {
    rawWorkflowData,
    refetchWorkflow,
    refetchVersions,
    relatedDocs,
    allVersions,
    signedVersionId,
    signedVersionObj,
  };
};

export type TDocumentData = ReturnType<typeof useDocumentData>;
