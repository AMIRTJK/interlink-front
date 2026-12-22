import { useEffect, useMemo, useState } from "react";
import type { Key } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { pickUrlOption, useDynamicSearchParams, useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { AppRoutes } from "@shared/config";
import {
  CorrespondenceResponse,
  CorrespondenseStatus,
} from "@entities/correspondence";
import type { IFolder } from "@features/MoveToFolderModal";

/** Вкладка статуса в адресе. Не `status`: так называется фильтр таблицы. */
const TAB_PARAM = "tab";

interface IParams {
  type: string;
  extraParams?: Record<string, unknown>;
}

interface IRegistryLocationState {
  openBookModal?: boolean;
  savedCorrespondenceId?: string | number;
}

export const useRegistryTableState = ({ type, extraParams }: IParams) => {
  const tabFromParams = extraParams?.tab;

  const defaultTab = type === "internal-incoming" ? "analysis" : "";

  const initialTab =
    typeof tabFromParams === "string" ? tabFromParams : defaultTab;

  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as IRegistryLocationState | null;
  const shouldOpenBookModal = Boolean(locationState?.openBookModal);
  const savedCorrespondenceId = locationState?.savedCorrespondenceId;

  const [correspondenceId, setCorrespondenceId] = useState<string | number | undefined>(() =>
    shouldOpenBookModal && savedCorrespondenceId ? savedCorrespondenceId : undefined,
  );

  const { params: searchParams, setParams } = useDynamicSearchParams();
  const { folderId } = searchParams;

  const isDefaultFolder = !!searchParams.defaultFolder;

  const currentTab = pickUrlOption<string>(
    searchParams[TAB_PARAM] ?? "",
    Object.values(CorrespondenseStatus),
    initialTab,
  );

  const setCurrentTab = (tab: string) =>
    setParams({ [TAB_PARAM]: tab === initialTab ? undefined : tab, page: 1 });

  const customTabs = useMemo(() => {
    if (type === "internal-incoming") {
      return [];
    }
    if (type === "internal-outgoing") {
      return [];
    }
    return undefined;
  }, [type]);

  const showCreateButton =
    (type.includes("incoming") || type.includes("outgoing")) &&
    !folderId &&
    !isDefaultFolder &&
    !type.includes("drafts") &&
    !type.includes("archive");

  const handleCreate = () => {
    navigate(`${location.pathname}/create`, {
      state: { fromRegistry: `${location.pathname}${location.search}` },
    });
  };

  const [folderModalRecordId, setFolderModalRecordId] = useState<number | null>(null);

  const { data: isAllowed, isPending } = useGetQuery({
    preload: true,
    preloadConditional: ["correspondence.create", "correspondence.view"],
  });

  const { data: countersData } = useGetQuery<
    Record<string, unknown>,
    { data?: Record<string, number> }
  >({
    url: ApiRoutes.GET_COUNTERS_CORRESPONDENCE,
    params: extraParams?.kind ? { kind: extraParams.kind } : {},
  });

  const tabCounts = useMemo(
    () => countersData?.data || {},
    [countersData],
  );

  const { data: foldersData } = useGetQuery<
    Record<string, unknown>,
    { data?: IFolder[] | { custom_flat?: IFolder[] } }
  >({
    url: type.includes("internal") ? ApiRoutes.GET_INTERNAL_FOLDERS : ApiRoutes.GET_FOLDERS,
  });

  const folders = useMemo(() => {
    const apiData = foldersData?.data;
    if (apiData && typeof apiData === "object" && !Array.isArray(apiData)) {
      return apiData.custom_flat || [];
    }
    return Array.isArray(apiData) ? apiData : [];
  }, [foldersData]);

  const [expandedRowKeys, setExpandedRowKeys] = useState<readonly Key[]>([]);

  const showExpandRow = type.includes("internal");

  const [isModalOpen, setIsModalOpen] = useState(shouldOpenBookModal);
  const [prevLocationState, setPrevLocationState] = useState(location.state);

  if (location.state !== prevLocationState) {
    setPrevLocationState(location.state);
    if (shouldOpenBookModal) {
      setIsModalOpen(true);
      if (savedCorrespondenceId) {
        setCorrespondenceId(savedCorrespondenceId);
      }
    }
  }

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleGetIdCorrespondence = (record: CorrespondenceResponse) => {
    setCorrespondenceId(record.id);
  };

  useEffect(() => {
    if (shouldOpenBookModal) {
      window.history.replaceState({}, document.title);
    }
  }, [shouldOpenBookModal, location.state]);

  const handleNavigateToExecution = (fromModal = false) => {
    navigate(
      AppRoutes.CORRESPONDENCE_INCOMING_SHOW.replace(
        ":id",
        String(correspondenceId),
      ),
      {
        state: {
          openExecution: true,
          returnToBookModal: fromModal,
          previousPath: location.pathname + location.search,
          savedCorrespondenceId: correspondenceId,
        },
      },
    );
  };

  const handleNavigateToLetter = (record: CorrespondenceResponse) => {
    const route = type.includes("external-incoming")
      ? AppRoutes.CORRESPONDENCE_INCOMING_SHOW
      : type.includes("internal-incoming")
        ? AppRoutes.INTERNAL_INCOMING_SHOW
        : type.includes("internal-outgoing") ||
            type.includes("internal-drafts") ||
            type.includes("internal-to-sign") ||
            type.includes("internal-to-approve")
          ? AppRoutes.INTERNAL_OUTGOING_SHOW
          : "";

    navigate(route.replace(":id", String(record.id)), {
      state: {
        fromRegistry: `${location.pathname}${location.search}`,
        lastOpenedId: String(record.id),
      },
    });
  };

  const showTabs = Array.isArray(customTabs)
    ? customTabs.length > 0
    : !!extraParams?.kind;

  return {
    currentTab,
    setCurrentTab,
    customTabs,
    showTabs,
    tabCounts,
    openFolderId: searchParams.folder_id,
    showCreateButton,
    handleCreate,
    isAllowed,
    isPending,
    folders,
    folderModalRecordId,
    setFolderModalRecordId,
    expandedRowKeys,
    setExpandedRowKeys,
    showExpandRow,
    isModalOpen,
    setIsModalOpen,
    handleOpenModal,
    handleGetIdCorrespondence,
    handleNavigateToExecution,
    handleNavigateToLetter,
  };
};
