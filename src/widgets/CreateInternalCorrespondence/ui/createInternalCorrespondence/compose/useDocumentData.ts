import { useMemo, useState } from "react";

import { ApiRoutes } from "@shared/api";
import { useGetQuery } from "@shared/lib";

import { STAMP_ATTR } from "../../../lib/constants";
import {
  buildVersionAuthors,
  collectRevokedVersionIds,
  mapDocumentVersions,
} from "../versionsLib";

interface IParams {
  id?: string | number;
}

/** Маршрут согласования, версии и структура связей сохранённого документа. */
export const useDocumentData = ({ id }: IParams) => {
  const { data: rawWorkflowData, refetch: refetchWorkflow } = useGetQuery({
    url: id ? ApiRoutes.INTERNAL_GET_WORKFLOW?.replace(":id", String(id)) : "",
    useToken: true,
    options: { enabled: !!id },
  });

  // Запрос списка версий документа
  const { data: versionsResponse, refetch: refetchVersions } = useGetQuery({
    url: id ? ApiRoutes.GET_INTERNAL_VERSIONS.replace(":id", String(id)) : "",
    useToken: true,
    options: {
      enabled: !!id,
      refetchOnWindowFocus: false,
    },
  });

  const { data: rawStructureData } = useGetQuery<
    Record<string, unknown>,
    { data: any }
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
    return wfSigs.some((sig: any) => sig.status === "signed");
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
        hasSignedWorkflowSignature,
      }),
    [versionsResponse, revokedVersionIds, hasSignedWorkflowSignature],
  );

  const signedVersionId = useMemo(() => {
    if (!hasSignedWorkflowSignature) return null;
    const backendSigned = allVersions.find(
      (v: any) => v.is_current_signed && v.signature_state !== "revoked",
    );
    if (backendSigned) return backendSigned.id;
    const stamped = allVersions.filter(
      (v: any) =>
        v.signature_state !== "revoked" &&
        typeof v.content === "string" &&
        v.content.includes(STAMP_ATTR),
    );
    if (stamped.length) return stamped[stamped.length - 1].id;
    return null;
  }, [allVersions, hasSignedWorkflowSignature]);

  const signedVersionObj = useMemo(
    () => (signedVersionId ? allVersions.find((v: any) => v.id === signedVersionId) : null),
    [allVersions, signedVersionId],
  );

  // Список уникальных авторов для выпадающего фильтра
  const versionAuthors = useMemo(
    () => buildVersionAuthors(allVersions),
    [allVersions],
  );

  const [selectedAuthorId, setSelectedAuthorId] = useState<
    string | number | null
  >(null);
  const [showAuthorDropdown, setShowAuthorDropdown] = useState(false);

  const filteredVersions = useMemo(() => {
    if (!selectedAuthorId) return allVersions;
    return allVersions.filter(
      (v: any) => v.author.id === String(selectedAuthorId),
    );
  }, [allVersions, selectedAuthorId]);

  return {
    rawWorkflowData,
    refetchWorkflow,
    refetchVersions,
    relatedDocs,
    allVersions,
    signedVersionId,
    signedVersionObj,
    versionAuthors,
    selectedAuthorId,
    setSelectedAuthorId,
    showAuthorDropdown,
    setShowAuthorDropdown,
    filteredVersions,
  };
};

export type TDocumentData = ReturnType<typeof useDocumentData>;
