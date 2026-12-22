import * as React from "react";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import type { IAdminUser } from "@entities/hr";
import { useToasts } from "../../lib/useToasts";
import type { ExtUser, RoleCard } from "../../model";
import {
  adaptExtUser,
  adaptRoleCard,
  extractPermNames,
  unwrapList,
} from "../../lib/adapters";
import { usePageWithinRange } from "../../lib/usePageWithinRange";
import { PER_PAGE } from "./usersViewModel";
import { useUsersUrlFilters } from "./useUsersUrlFilters";

export function useUsersViewState() {
  const { toasts, addToast, removeToast } = useToasts();
  const [checkedUsers, setCheckedUsers] = React.useState<Set<string>>(
    new Set(),
  );
  const [profileUser, setProfileUser] = React.useState<ExtUser | null>(null);
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [activeActionsUserId, setActiveActionsUserId] = React.useState<string | null>(null);

  React.useEffect(() => {
    const handleGlobalClick = () => {
      setActiveActionsUserId(null);
    };
    document.addEventListener("click", handleGlobalClick);
    return () => document.removeEventListener("click", handleGlobalClick);
  }, []);

  const { data: rolesData } = useGetQuery({
    url: ApiRoutes.GET_ROLES,
    useToken: true,
    options: {
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      staleTime: 30 * 60 * 1000,
    },
  });

  const { data: deptsData } = useGetQuery({
    url: ApiRoutes.GET_DEPARTMENTS,
    useToken: true,
    options: {
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      staleTime: 30 * 60 * 1000,
    },
  });

  const departments = React.useMemo(
    () => unwrapList<{ id: number; name: string }>(deptsData),
    [deptsData],
  );

  const rolesList = React.useMemo(
    () =>
      unwrapList<{ id: number; name: string; permissions?: unknown }>(
        rolesData,
      ),
    [rolesData],
  );
  const allRoleNames = React.useMemo(
    () => rolesList.map((r) => r.name),
    [rolesList],
  );

  const departmentNames = React.useMemo(() => departments.map((d) => d.name), [departments]);

  const urlFilters = useUsersUrlFilters(allRoleNames, departmentNames);
  const {
    searchQuery,
    chipFilter,
    departmentFilter,
    statusFilter,
    currentPage,
    setCurrentPage,
  } = urlFilters;

  const queryParams = React.useMemo(() => {
    const p: Record<string, string> = {
      page: String(currentPage),
      per_page: String(PER_PAGE),
    };
    if (searchQuery) p.search = searchQuery;
    if (chipFilter) p.role = chipFilter;
    if (departmentFilter) p.department = departmentFilter;
    if (statusFilter) p.status = statusFilter;
    return p;
  }, [currentPage, searchQuery, chipFilter, departmentFilter, statusFilter]);

  const { data: usersData } = useGetQuery({
    url: ApiRoutes.GET_USERS,
    useToken: true,
    params: queryParams,
    options: {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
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

  const rawUsers = React.useMemo(
    () => unwrapList<IAdminUser>(usersData),
    [usersData],
  );
  const totalUsers = React.useMemo(() => {
    const d = usersData as
      | { data?: { total?: number }; total?: number }
      | undefined;
    return d?.data?.total ?? d?.total ?? rawUsers.length;
  }, [usersData, rawUsers.length]);

  const perPage = React.useMemo(() => {
    const d = usersData as
      | { data?: { per_page?: number }; per_page?: number }
      | undefined;
    return d?.data?.per_page ?? d?.per_page ?? PER_PAGE;
  }, [usersData]);

  usePageWithinRange(currentPage, totalUsers, perPage, setCurrentPage);

  const users = React.useMemo(
    () => rawUsers.map(adaptExtUser),
    [rawUsers],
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

  const roleCards: RoleCard[] = React.useMemo(
    () =>
      rolesList.map((r) => adaptRoleCard(r, { allPermNames, userCount: 0 })),
    [rolesList, allPermNames],
  );

  const chipFilters = React.useMemo(
    () => [
      { label: "Все", filter: null as string | null },
      ...allRoleNames.map((name) => ({ label: name, filter: name })),
    ],
    [allRoleNames],
  );

  const statChips = React.useMemo(
    () => [{ label: "Всего", value: totalUsers, dot: null as string | null }],
    [totalUsers],
  );

  return {
    toasts,
    addToast,
    removeToast,
    ...urlFilters,
    checkedUsers,
    setCheckedUsers,
    profileUser,
    setProfileUser,
    isAddOpen,
    setIsAddOpen,
    activeActionsUserId,
    setActiveActionsUserId,
    departments,
    users,
    totalUsers,
    perPage,
    allRoleNames,
    roleCards,
    chipFilters,
    statChips,
  };
}
