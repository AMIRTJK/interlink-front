import * as React from "react";
import type { TableRowSelection } from "antd/es/table/interface";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { useRoleUserCounts, type IAdminUser } from "@entities/hr";
import { usePageWithinRange } from "../../lib/usePageWithinRange";
import { useToasts } from "../../lib/useToasts";
import { useRolesUrlState } from "./useRolesUrlState";
import type { RoleCard, ExtUser, TableUser } from "../../model";
import {
  adaptRoleCard,
  adaptTableUser,
  adaptExtUser,
  extractPermNames,
  unwrapList,
} from "../../lib/adapters";
import {
  PER_PAGE,
  ROLES_VIEW_MODE_STORAGE_KEY,
  type RolesViewMode,
} from "./rolesViewModel";

export function useRolesViewState() {
  const { toasts, addToast, removeToast } = useToasts();
  // Удалить роль можно и при закрытой панели: в адресе такой выбор не нужен.
  const [roleToDeleteId, setRoleToDeleteId] = React.useState<string | null>(null);
  const [isFirstOpen, setIsFirstOpen] = React.useState(false);
  const [pulsingCardId, setPulsingCardId] = React.useState<string | null>(null);
  const [viewMode, setViewMode] = React.useState<RolesViewMode>(() => {
    try {
      const saved = localStorage.getItem(ROLES_VIEW_MODE_STORAGE_KEY);
      if (saved === "block" || saved === "registry") return saved;
    } catch {
      // ignore
    }
    return "block";
  });
  const [viewTransitioning, setViewTransitioning] = React.useState(false);
  const [checkedUsers, setCheckedUsers] = React.useState<Set<string>>(() => new Set());
  const [showCreateRole, setShowCreateRole] = React.useState(false);
  const [showCreateUiPerm, setShowCreateUiPerm] = React.useState(false);
  const [showDeleteRole, setShowDeleteRole] = React.useState(false);
  const [profileUser, setProfileUser] = React.useState<ExtUser | null>(null);
  const viewTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pulseTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(
    () => () => {
      if (viewTimerRef.current) clearTimeout(viewTimerRef.current);
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    },
    [],
  );

  const { data: rolesData, isLoading: isRolesLoading } = useGetQuery({
    url: ApiRoutes.GET_ROLES,
    useToken: true,
    options: { refetchOnWindowFocus: false, staleTime: 30 * 60 * 1000 },
  });

  const { data: allPermsData } = useGetQuery({
    url: ApiRoutes.FETCH_PERMISSIONS,
    useToken: true,
    options: {
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      staleTime: 30 * 60 * 1000,
    },
  });

  const rolesList = React.useMemo(
    () =>
      unwrapList<{
        id: number;
        name: string;
        description?: string;
        permissions?: unknown;
        created_at?: string;
      }>(rolesData),
    [rolesData],
  );

  const roleIds = React.useMemo(() => rolesList.map((r) => String(r.id)), [rolesList]);
  const {
    searchInput,
    handleSearchChange,
    searchQuery,
    currentPage,
    setCurrentPage,
    drawerOpen,
    openRoleId,
    isRolePending,
    openRole,
    closeRole,
  } = useRolesUrlState(roleIds, isRolesLoading);
  const selectedRoleId = openRoleId ?? roleToDeleteId;

  const allPermNames = React.useMemo(() => {
    const set = new Set<string>();
    const rawSystem = (allPermsData as { data?: unknown })?.data ?? allPermsData;
    extractPermNames(rawSystem).forEach((n) => set.add(n));
    rolesList.forEach((r) =>
      extractPermNames(r.permissions).forEach((n) => set.add(n)),
    );
    return Array.from(set);
  }, [allPermsData, rolesList]);

  const roleNames = React.useMemo(() => rolesList.map((r) => r.name), [rolesList]);
  const roleUserCounts = useRoleUserCounts(roleNames);

  const roleCards: RoleCard[] = React.useMemo(
    () =>
      rolesList.map((r) =>
        adaptRoleCard(r, {
          allPermNames,
          userCount: roleUserCounts[r.name] ?? 0,
        }),
      ),
    [rolesList, allPermNames, roleUserCounts],
  );

  const selectedCard = roleCards.find((c) => c.id === selectedRoleId) ?? null;
  const selectedRoleName = selectedCard?.name ?? null;
  const isRoleFiltered = drawerOpen && selectedRoleName !== null;

  // Пользователи (для таблицы) — фильтр по выбранной роли + поиск
  const usersParams = React.useMemo(() => {
    const p: Record<string, string> = {
      page: String(currentPage),
      per_page: String(PER_PAGE),
    };
    if (isRoleFiltered && selectedRoleName) p.role = selectedRoleName;
    if (searchQuery) p.search = searchQuery;
    return p;
  }, [currentPage, isRoleFiltered, selectedRoleName, searchQuery]);

  const { data: usersData } = useGetQuery({
    url: ApiRoutes.GET_USERS,
    useToken: true,
    params: usersParams,
    options: {
      enabled: !isRolePending,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  });

  const rawUsers = React.useMemo(() => unwrapList<IAdminUser>(usersData), [usersData]);
  const displayedUsers = React.useMemo(() => rawUsers.map(adaptTableUser), [rawUsers]);
  const totalUsers = React.useMemo(() => {
    const d = usersData as
      | { data?: { total?: number }; total?: number }
      | undefined;
    return d?.data?.total ?? d?.total ?? displayedUsers.length;
  }, [usersData, displayedUsers.length]);

  usePageWithinRange(currentPage, totalUsers, PER_PAGE, setCurrentPage);

  const memberInitials = React.useMemo(
    () => displayedUsers.slice(0, 12).map((u) => u.avatarInitials),
    [displayedUsers],
  );

  const switchView = (mode: RolesViewMode) => {
    if (mode === viewMode) return;
    setViewTransitioning(true);
    try {
      localStorage.setItem(ROLES_VIEW_MODE_STORAGE_KEY, mode);
    } catch {
      // ignore
    }
    if (viewTimerRef.current) clearTimeout(viewTimerRef.current);
    viewTimerRef.current = setTimeout(() => {
      setViewMode(mode);
      setViewTransitioning(false);
    }, 150);
  };

  const handleCardClick = (cardId: string) => {
    setProfileUser(null);
    if (selectedRoleId === cardId && drawerOpen) {
      closeRole();
      setPulsingCardId(null);
    } else {
      const isOpening = !drawerOpen || selectedRoleId === null;
      setIsFirstOpen(isOpening);
      openRole(cardId);
      setPulsingCardId(cardId);
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = setTimeout(() => setPulsingCardId(null), 700);
    }
  };

  const requestDeleteRole = (cardId: string) => {
    if (!drawerOpen) setRoleToDeleteId(cardId);
    else if (cardId !== openRoleId) openRole(cardId);
    setShowDeleteRole(true);
  };

  const handleRowClick = (userId: string) => {
    const rawUser = rawUsers.find((u) => String(u.id) === userId);
    if (!rawUser) return;
    setIsFirstOpen(!profileUser);
    setProfileUser(adaptExtUser(rawUser));
  };

  const rowSelection: TableRowSelection<TableUser> = {
    selectedRowKeys: Array.from(checkedUsers),
    onChange: (keys) => setCheckedUsers(new Set(keys.map(String))),
  };

  const showRoleDrawer = drawerOpen && selectedCard;

  return {
    toasts,
    addToast,
    removeToast,
    selectedRoleId,
    drawerOpen,
    closeRole,
    requestDeleteRole,
    isFirstOpen,
    pulsingCardId,
    viewMode,
    viewTransitioning,
    searchInput,
    handleSearchChange,
    currentPage,
    setCurrentPage,
    showCreateRole,
    setShowCreateRole,
    showCreateUiPerm,
    setShowCreateUiPerm,
    showDeleteRole,
    setShowDeleteRole,
    profileUser,
    setProfileUser,
    allPermNames,
    roleCards,
    selectedCard,
    selectedRoleName,
    isRoleFiltered,
    displayedUsers,
    totalUsers,
    memberInitials,
    switchView,
    handleCardClick,
    handleRowClick,
    rowSelection,
    showRoleDrawer,
  };
}
