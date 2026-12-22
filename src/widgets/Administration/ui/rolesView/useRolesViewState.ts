import * as React from "react";
import type { TableRowSelection } from "antd/es/table/interface";
import { useDebouncedCallback, useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { useRoleUserCounts, type IAdminUser } from "@entities/hr";
import { useToasts } from "../../lib/useToasts";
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

const SEARCH_DEBOUNCE_MS = 300;

export function useRolesViewState() {
  const { toasts, addToast, removeToast } = useToasts();
  const [selectedRoleId, setSelectedRoleId] = React.useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState(true);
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
  const [searchInput, setSearchInput] = React.useState("");
  const [searchQuery, setSearchQuery] = React.useState("");
  const applySearch = useDebouncedCallback((value: unknown) => {
    setSearchQuery(String(value ?? ""));
  }, SEARCH_DEBOUNCE_MS);
  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    applySearch(value);
  };
  const [currentPage, setCurrentPage] = React.useState(1);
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

  const { data: rolesData } = useGetQuery({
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

  // Выбор первой роли по умолчанию и сброс пагинации при смене фильтров
  const firstRoleId = roleCards[0]?.id ?? null;
  if (firstRoleId !== null && selectedRoleId === null && drawerOpen) {
    setSelectedRoleId(firstRoleId);
  }

  const [prevPageKey, setPrevPageKey] = React.useState({ selectedRoleId, searchQuery });
  if (prevPageKey.selectedRoleId !== selectedRoleId || prevPageKey.searchQuery !== searchQuery) {
    setPrevPageKey({ selectedRoleId, searchQuery });
    if (currentPage !== 1) setCurrentPage(1);
  }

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
      setDrawerOpen(false);
      setSelectedRoleId(null);
      setPulsingCardId(null);
    } else {
      const isOpening = !drawerOpen || selectedRoleId === null;
      setIsFirstOpen(isOpening);
      setSelectedRoleId(cardId);
      setDrawerOpen(true);
      setPulsingCardId(cardId);
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = setTimeout(() => setPulsingCardId(null), 700);
    }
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
    setSelectedRoleId,
    drawerOpen,
    setDrawerOpen,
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
