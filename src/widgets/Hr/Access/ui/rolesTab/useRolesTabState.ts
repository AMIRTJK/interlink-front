import { useState, useMemo } from "react";
import { Modal } from "antd";
import { useGetQuery, useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import type { IAdminUser } from "@entities/hr";
import { normalizeAccessUsers } from "../../lib";
import type { IAccessUser } from "../../model";
import { useRoleUserCounts } from "@entities/hr";

interface IRoleListItem {
  id: number;
  name: string;
  permissions?: string[] | { name: string }[];
}

export function useRolesTabState() {
  const { data: rolesData } = useGetQuery({
    url: ApiRoutes.GET_ROLES,
    useToken: true,
    options: {
      refetchOnWindowFocus: false,
      staleTime: 30 * 60 * 1000,
    },
  });

  const { data: allPermsData } = useGetQuery({
    url: ApiRoutes.FETCH_PERMISSIONS,
    useToken: true,
    options: {
      refetchOnWindowFocus: false,
      staleTime: 30 * 60 * 1000,
    },
  });

  const rolesList = useMemo(() => {
    const raw = (rolesData?.data?.data ||
      rolesData?.data ||
      rolesData ||
      []) as IRoleListItem[];
    return Array.isArray(raw) ? raw : [];
  }, [rolesData]);

  const [selectedRole, setSelectedRole] = useState<IRoleListItem | null>(() =>
    rolesList.length > 0 ? rolesList[0] : null,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreateUiPermOpen, setIsCreateUiPermOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [rolesPage, setRolesPage] = useState(1);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [viewingUser, setViewingUser] = useState<IAccessUser | null>(null);
  const [editingUser, setEditingUser] = useState<IAdminUser | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [prevRolesCount, setPrevRolesCount] = useState(rolesList.length);
  if (prevRolesCount !== rolesList.length) {
    setPrevRolesCount(rolesList.length);
    setRolesPage(1);
  }

  const [prevRolesList, setPrevRolesList] = useState(rolesList);
  if (prevRolesList !== rolesList) {
    setPrevRolesList(rolesList);
    if (rolesList.length > 0) {
      const next = !selectedRole
        ? rolesList[0]
        : (rolesList.find((r) => r.id === selectedRole.id) ?? selectedRole);
      if (next !== selectedRole) {
        setSelectedRole(next);
      }
    }
  }

  const selectedRoleId = selectedRole?.id;
  const [prevUsersFilter, setPrevUsersFilter] = useState({
    roleId: selectedRoleId,
    search: searchQuery,
  });
  if (
    prevUsersFilter.roleId !== selectedRoleId ||
    prevUsersFilter.search !== searchQuery
  ) {
    setPrevUsersFilter({ roleId: selectedRoleId, search: searchQuery });
    setCurrentPage(1);
  }

  const roleUserCounts = useRoleUserCounts(rolesList.map((r) => r.name));

  const paginatedRoles = useMemo(() => {
    const start = (rolesPage - 1) * 6;
    return rolesList.slice(start, start + 6);
  }, [rolesList, rolesPage]);

  const { data: usersData, isLoading: usersLoading } = useGetQuery({
    url: ApiRoutes.GET_USERS,
    useToken: true,
    params: useMemo(() => {
      const p: Record<string, any> = {};
      if (selectedRole) {
        p.role = selectedRole.name;
      }
      if (searchQuery) {
        p.search = searchQuery;
      }
      p.page = currentPage;
      p.per_page = 15;
      return p;
    }, [selectedRole, searchQuery, currentPage]),
    options: {
      enabled: !!selectedRole,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  });

  const rawUsers = useMemo(() => {
    const raw = (usersData?.data?.data ||
      usersData?.data ||
      usersData ||
      []) as any[];
    return raw;
  }, [usersData]);

  const normalizedUsers = useMemo(() => {
    return normalizeAccessUsers(rawUsers);
  }, [rawUsers]);

  const allSystemPermissions = useMemo(() => {
    const perms = new Set<string>();
    const rawSystem = allPermsData?.data || allPermsData;
    if (Array.isArray(rawSystem)) {
      rawSystem.forEach((p: any) => {
        const name = typeof p === "string" ? p : p?.name;
        if (name) perms.add(name);
      });
    }
    rolesList.forEach((role) => {
      if (Array.isArray(role.permissions)) {
        role.permissions.forEach((p) => {
          if (typeof p === "string") {
            perms.add(p);
          } else if (p && typeof p === "object" && p.name) {
            perms.add(p.name);
          }
        });
      }
    });
    return Array.from(perms);
  }, [allPermsData, rolesList]);

  const deleteRoleM = useMutationQuery({
    url: (d: { id: number }) =>
      ApiRoutes.DELETE_ROLE.replace(":id", String(d.id)),
    method: "DELETE",
    messages: {
      success: "Роль успешно удалена",
      invalidate: [ApiRoutes.GET_ROLES, ApiRoutes.GET_USERS],
    },
  });

  const deleteUserM = useMutationQuery({
    url: (d: { id: number }) =>
      ApiRoutes.DELETE_USER.replace(":id", String(d.id)),
    method: "DELETE",
    messages: {
      success: "Пользователь успешно удален",
      invalidate: [ApiRoutes.GET_USERS],
    },
  });

  const handleOpenEditUser = (user: IAccessUser) => {
    setEditingUser(user.raw);
    setIsFormOpen(true);
  };

  const handleDeleteUser = (id: number) => {
    deleteUserM.mutate({ id });
  };

  const handleDeleteRole = (roleItem: any) => {
    Modal.confirm({
      title: "Удалить роль?",
      content: "Это действие необратимо.",
      okText: "Удалить",
      okType: "danger",
      cancelText: "Отмена",
      onOk: () => {
        deleteRoleM.mutate(
          { id: roleItem.id },
          {
            onSuccess: () => {
              if (selectedRole?.id === roleItem.id) {
                setSelectedRole(null);
              }
            },
          },
        );
      },
    });
  };

  const totalUsers =
    usersData?.data?.total || usersData?.total || normalizedUsers.length;
  const perPage = usersData?.data?.per_page || usersData?.per_page || 15;

  return {
    selectedRole,
    setSelectedRole,
    searchQuery,
    setSearchQuery,
    isCreateOpen,
    setIsCreateOpen,
    isCreateUiPermOpen,
    setIsCreateUiPermOpen,
    currentPage,
    setCurrentPage,
    rolesPage,
    setRolesPage,
    viewMode,
    setViewMode,
    viewingUser,
    setViewingUser,
    editingUser,
    isFormOpen,
    setIsFormOpen,
    rolesList,
    roleUserCounts,
    paginatedRoles,
    usersLoading,
    normalizedUsers,
    allSystemPermissions,
    handleOpenEditUser,
    handleDeleteUser,
    handleDeleteRole,
    totalUsers,
    perPage,
  };
}
