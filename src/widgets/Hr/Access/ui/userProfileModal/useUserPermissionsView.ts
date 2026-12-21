import { useMemo, useEffect } from "react";
import { extractPermNames } from "../../lib";
import {
  ACTION_TRANSLATIONS,
  PERMISSIONS_PAGE_SIZE,
  ACCESS_LEVELS_PAGE_SIZE,
} from "./userProfileModalModel";

interface IRoleItem {
  id: number;
  name: string;
  permissions?: string[] | { name: string }[];
}

interface IProps {
  allPermsData: unknown;
  rolesList: IRoleItem[];
  selectedRoles: string[];
  originalRoles: string[];
  backendRolePermissions: string[];
  directPermissionsState: string[];
  deniedPermissionsState: string[];
  permissionsPage: number;
  accessPage: number;
  setAccessPage: (page: number) => void;
}

export function useUserPermissionsView({
  allPermsData,
  rolesList,
  selectedRoles,
  originalRoles,
  backendRolePermissions,
  directPermissionsState,
  deniedPermissionsState,
  permissionsPage,
  accessPage,
  setAccessPage,
}: IProps) {
  const allSystemPermissions = useMemo(() => {
    const perms = new Set<string>();
    const dataObj = allPermsData as { data?: unknown } | undefined;
    const rawSystem = dataObj?.data || allPermsData;
    if (Array.isArray(rawSystem)) {
      rawSystem.forEach((p: string | { name?: string } | null) => {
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

  const groupedPermissions = useMemo(() => {
    const groups: Record<string, { label: string; name: string }[]> = {};
    allSystemPermissions.forEach((permName) => {
      const parts = permName.split(".");
      const moduleName = parts[0];
      const actionName = parts.slice(1).join(".");
      if (!groups[moduleName]) {
        groups[moduleName] = [];
      }
      groups[moduleName].push({
        label: ACTION_TRANSLATIONS[actionName] || actionName,
        name: permName,
      });
    });
    return groups;
  }, [allSystemPermissions]);


  const paginatedGroupEntries = useMemo(() => {
    const entries = Object.entries(groupedPermissions);
    const start = (permissionsPage - 1) * PERMISSIONS_PAGE_SIZE;
    return entries.slice(start, start + PERMISSIONS_PAGE_SIZE);
  }, [groupedPermissions, permissionsPage]);


  const rolesUnchanged = useMemo(() => {
    if (selectedRoles.length !== originalRoles.length) return false;
    const a = [...selectedRoles].sort();
    const b = [...originalRoles].sort();
    return a.every((role, i) => role === b[i]);
  }, [selectedRoles, originalRoles]);

  const roleGrantedPermissions = useMemo(() => {
    if (rolesUnchanged && backendRolePermissions.length) {
      return backendRolePermissions;
    }
    const perms = new Set<string>();
    selectedRoles.forEach((roleName) => {
      const roleObj = rolesList.find((r) => r.name === roleName);
      extractPermNames(roleObj?.permissions).forEach((p) => perms.add(p));
    });
    return Array.from(perms);
  }, [rolesUnchanged, backendRolePermissions, selectedRoles, rolesList]);

  const effectivePermissions = useMemo(() => {
    const perms = new Set<string>(roleGrantedPermissions);
    directPermissionsState.forEach((p) => perms.add(p));
    deniedPermissionsState.forEach((p) => perms.delete(p));
    return Array.from(perms);
  }, [roleGrantedPermissions, directPermissionsState, deniedPermissionsState]);

  const relevantPermissions = useMemo(() => {
    const activeModules = new Set(effectivePermissions.map((p) => p.split(".")[0]));
    return allSystemPermissions.filter((perm) => activeModules.has(perm.split(".")[0]));
  }, [allSystemPermissions, effectivePermissions]);

  const paginatedAccessLevels = useMemo(() => {
    const start = (accessPage - 1) * ACCESS_LEVELS_PAGE_SIZE;
    return relevantPermissions.slice(start, start + ACCESS_LEVELS_PAGE_SIZE);
  }, [relevantPermissions, accessPage]);

  useEffect(() => {
    setAccessPage(1);
  }, [relevantPermissions, setAccessPage]);

  return {
    allSystemPermissions,
    groupedPermissions,
    paginatedGroupEntries,
    roleGrantedPermissions,
    effectivePermissions,
    relevantPermissions,
    paginatedAccessLevels,
  };
}
