import { useState, useMemo } from "react";
import { useGetQuery, useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import type { IAccessUser } from "../../model";
import { extractPermNames } from "../../lib";
import {
  ACTION_TRANSLATIONS,
  MODULE_TRANSLATIONS,
} from "../rolePermissionsSidebar/rolePermissionsSidebarModel";

interface IProps {
  user: IAccessUser | null;
  allSystemPermissions: string[];
}

const samePermList = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  return b.every((item) => setA.has(item));
};

const parseUserPermissions = (userPermsData: unknown) => {
  const dataObj = userPermsData as
    | {
        data?: {
          direct_permissions?: unknown;
          denied_permissions?: unknown;
          role_permissions?: unknown;
        };
        direct_permissions?: unknown;
        denied_permissions?: unknown;
        role_permissions?: unknown;
      }
    | undefined;
  const rawUserPerms = dataObj?.data || dataObj;
  return {
    direct: extractPermNames(rawUserPerms?.direct_permissions),
    denied: extractPermNames(rawUserPerms?.denied_permissions),
    role: extractPermNames(rawUserPerms?.role_permissions),
  };
};

export function useUserPermissionsSidebarState({
  user,
  allSystemPermissions,
}: IProps) {
  const userPermsUrl = user
    ? ApiRoutes.GET_USER_PERMISSIONS.replace(":id", String(user.id))
    : undefined;

  const { data: userPermsData, isLoading: isUserPermsLoading } = useGetQuery({
    url: userPermsUrl,
    useToken: true,
    options: {
      enabled: !!user,
      refetchOnWindowFocus: false,
      staleTime: 0,
    },
  });

  const [directPermissionsState, setDirectPermissionsState] = useState<string[]>([]);
  const [deniedPermissionsState, setDeniedPermissionsState] = useState<string[]>([]);
  const [serverDirect, setServerDirect] = useState<string[]>([]);
  const [serverDenied, setServerDenied] = useState<string[]>([]);
  const [roleGrantedPermissions, setRoleGrantedPermissions] = useState<string[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarPage, setSidebarPage] = useState(1);

  const [prevPageKey, setPrevPageKey] = useState({ user, searchQuery });
  if (prevPageKey.user !== user || prevPageKey.searchQuery !== searchQuery) {
    setPrevPageKey({ user, searchQuery });
    setSidebarPage(1);
  }

  const userId = user?.id;
  const [prevSync, setPrevSync] = useState<{
    userId: number | undefined;
    userPermsData: unknown;
  }>({ userId, userPermsData: undefined });

  if (prevSync.userId !== userId || prevSync.userPermsData !== userPermsData) {
    const userChanged = prevSync.userId !== userId;
    setPrevSync({ userId, userPermsData });
    if (userPermsData) {
      const parsed = parseUserPermissions(userPermsData);
      setRoleGrantedPermissions(parsed.role);
      setDirectPermissionsState(parsed.direct);
      setDeniedPermissionsState(parsed.denied);
      setServerDirect(parsed.direct);
      setServerDenied(parsed.denied);
      setIsInitialized(true);
    } else if (userChanged) {
      setIsInitialized(false);
    }
  }

  const isDataLoading = isUserPermsLoading || !isInitialized;

  const updateDirectM = useMutationQuery({
    url: () =>
      user
        ? ApiRoutes.UPDATE_USER_DIRECT_PERMISSIONS.replace(":id", String(user.id))
        : "",
    method: "PUT",
    messages: {
      success: "Прямые права сохранены",
      invalidate: [ApiRoutes.GET_USERS, userPermsUrl || ""],
    },
  });

  const updateDeniedM = useMutationQuery({
    url: () =>
      user
        ? ApiRoutes.UPDATE_USER_DENIED_PERMISSIONS.replace(":id", String(user.id))
        : "",
    method: "PUT",
    messages: {
      success: "Права пользователя сохранены",
      invalidate: [ApiRoutes.GET_USERS, userPermsUrl || ""],
    },
  });

  const handleToggleDirect = (permissionName: string) => {
    setDirectPermissionsState((prev) =>
      prev.includes(permissionName)
        ? prev.filter((p) => p !== permissionName)
        : [...prev, permissionName],
    );
  };

  const handleToggleDenied = (permissionName: string) => {
    setDeniedPermissionsState((prev) =>
      prev.includes(permissionName)
        ? prev.filter((p) => p !== permissionName)
        : [...prev, permissionName],
    );
  };

  const handleSave = () => {
    const directChanged = !samePermList(serverDirect, directPermissionsState);
    const deniedChanged = !samePermList(serverDenied, deniedPermissionsState);

    if (!directChanged && !deniedChanged) return;

    const finish = () => {
      setServerDirect(directPermissionsState);
      setServerDenied(deniedPermissionsState);
    };

    if (directChanged && deniedChanged) {
      updateDirectM.mutate(
        { permissions: directPermissionsState },
        {
          onSuccess: () => {
            updateDeniedM.mutate(
              { permissions: deniedPermissionsState },
              { onSuccess: finish },
            );
          },
        },
      );
    } else if (directChanged) {
      updateDirectM.mutate(
        { permissions: directPermissionsState },
        { onSuccess: finish },
      );
    } else {
      updateDeniedM.mutate(
        { permissions: deniedPermissionsState },
        { onSuccess: finish },
      );
    }
  };

  const filteredGroups = useMemo(() => {
    const groups: Record<string, { label: string; name: string }[]> = {};
    const query = searchQuery.toLowerCase();

    allSystemPermissions.forEach((permName) => {
      const parts = permName.split(".");
      const moduleName = parts[0];
      const actionName = parts.slice(1).join(".");
      const label = ACTION_TRANSLATIONS[actionName] || actionName;

      const moduleTitle = MODULE_TRANSLATIONS[moduleName] || moduleName;
      const matchesModule = moduleTitle.toLowerCase().includes(query);
      const matchesAction =
        label.toLowerCase().includes(query) ||
        permName.toLowerCase().includes(query);

      if (query && !matchesModule && !matchesAction) return;

      if (!groups[moduleName]) {
        groups[moduleName] = [];
      }
      groups[moduleName].push({ label, name: permName });
    });
    return groups;
  }, [allSystemPermissions, searchQuery]);

  const paginatedGroups = useMemo(() => {
    const entries = Object.entries(filteredGroups);
    const start = (sidebarPage - 1) * 3;
    return entries.slice(start, start + 3);
  }, [filteredGroups, sidebarPage]);

  const totalSidebarPages = useMemo(() => {
    const entries = Object.entries(filteredGroups);
    return Math.ceil(entries.length / 3);
  }, [filteredGroups]);

  return {
    directPermissionsState,
    deniedPermissionsState,
    roleGrantedPermissions,
    searchQuery,
    setSearchQuery,
    sidebarPage,
    setSidebarPage,
    isDataLoading,
    filteredGroups,
    paginatedGroups,
    totalSidebarPages,
    handleToggleDirect,
    handleToggleDenied,
    handleSave,
    isPending: updateDirectM.isPending || updateDeniedM.isPending,
  };
}
