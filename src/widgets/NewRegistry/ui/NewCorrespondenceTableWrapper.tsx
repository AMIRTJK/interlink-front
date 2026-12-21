import { useSearchParams, useParams } from "react-router-dom";
import { useMemo } from "react";
import { ApiRoutes } from "@shared/api";
import { NewRegistry } from "./NewRegistry";

interface IncomingTableWrapperProps {
  type: string;
  createButtonText?: string;
  baseParams?: Record<string, unknown>;
}

export const NewCorrespondenceTableWrapper = ({
  type,
  createButtonText,
  baseParams,
}: IncomingTableWrapperProps) => {
  const [searchParams] = useSearchParams();
  const { id: pathId } = useParams<{ id: string }>();

  const folder_id = pathId ?? searchParams.get("folder_id");

  const { params, url } = useMemo(() => {
    const currentParams = { ...baseParams };

    if (folder_id) {
      currentParams.folder_id = parseInt(folder_id, 10);
    }

    if (type === "internal-incoming") {
      return {
        params: currentParams,
        url: ApiRoutes.GET_INTERNAL_INCOMING,
      };
    }

    if (type === "internal-outgoing") {
      return {
        params: currentParams,
        url: ApiRoutes.GET_INTERNAL_OUTGOING,
      };
    }

    if (type === "internal-drafts") {
      return {
        params: currentParams,
        url: ApiRoutes.GET_INTERNAL_DRAFTS,
      };
    }

    return {
      params: currentParams,
      url: ApiRoutes.GET_CORRESPONDENCES,
    };
  }, [baseParams, folder_id, type]);

  return (
    <>
      <NewRegistry
        type={type}
        createButtonText={createButtonText}
        extraParams={params}
        url={url}
      />
    </>
  );
};
