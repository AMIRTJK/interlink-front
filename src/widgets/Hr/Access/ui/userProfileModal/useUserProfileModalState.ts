import { useState, useMemo, useEffect } from "react";
import { Modal } from "antd";
import { IAccessUser } from "../../model";
import { extractPermNames } from "../../lib";
import {
  TTab,
  PERMISSIONS_PAGE_SIZE,
  ACCESS_LEVELS_PAGE_SIZE,
} from "./userProfileModalModel";
import { resolveUserDetails } from "./userProfileModalLib";
import { savePermissionsChanges } from "./savePermissionsChanges";
import { useUserProfileMutations } from "./useUserProfileMutations";
import { useUserProfileQueries } from "./useUserProfileQueries";
import { useUserPermissionsView } from "./useUserPermissionsView";

interface IUseUserProfileModalStateProps {
  user: IAccessUser;
  onClose: () => void;
  onEdit: (user: IAccessUser) => void;
  onDelete: (id: number) => void;
  allRoles: {
    id: number;
    name: string;
    permissions?: string[] | { name: string }[];
  }[];
}

export function useUserProfileModalState({
  user,
  onClose,
  onEdit,
  onDelete,
  allRoles: rolesList,
}: IUseUserProfileModalStateProps) {
  const [tab, setTab] = useState<TTab>("profile");
  const [selectedRoles, setSelectedRoles] = useState<string[]>(user.roles);
  const [originalRoles, setOriginalRoles] = useState<string[]>(user.roles);
  const [backendRolePermissions, setBackendRolePermissions] = useState<string[]>([]);
  const [directPermissionsState, setDirectPermissionsState] = useState<string[]>([]);
  const [deniedPermissionsState, setDeniedPermissionsState] = useState<string[]>([]);
  const [serverDirect, setServerDirect] = useState<string[]>([]);
  const [serverDenied, setServerDenied] = useState<string[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [permissionsPage, setPermissionsPage] = useState(1);
  const [accessPage, setAccessPage] = useState(1);

  const { detailData, allPermsData, userPermsData, userPermsUrl, isLoading } =
    useUserProfileQueries(user.id);

  const isDataLoading = isLoading || !isInitialized;

  useEffect(() => {
    if (isInitialized || !detailData || !userPermsData || rolesList.length === 0) {
      return;
    }
    const rawRoles = detailData?.data?.roles || detailData?.roles;
    const roleNames: string[] = extractPermNames(rawRoles);
    if (roleNames.length) {
      setSelectedRoles(roleNames);
      setOriginalRoles(roleNames);
    }

    const rawUserPerms = userPermsData?.data || userPermsData;
    const direct = extractPermNames(rawUserPerms?.direct_permissions);
    const denied = extractPermNames(rawUserPerms?.denied_permissions);
    setBackendRolePermissions(extractPermNames(rawUserPerms?.role_permissions));
    setDirectPermissionsState(direct);
    setDeniedPermissionsState(denied);
    setServerDirect(direct);
    setServerDenied(denied);
    setIsInitialized(true);
  }, [detailData, userPermsData, isInitialized, rolesList]);

  const { updateRolesM, updateDirectM, updateDeniedM, updateStatusM } =
    useUserProfileMutations(user.id, userPermsUrl);

  const {
    groupedPermissions,
    paginatedGroupEntries,
    roleGrantedPermissions,
    effectivePermissions,
    relevantPermissions,
    paginatedAccessLevels,
  } = useUserPermissionsView({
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

  const handleResetToStandard = () => {
    setDirectPermissionsState([]);
    setDeniedPermissionsState([]);
  };

  const availableRolesToAdd = useMemo(() => {
    return rolesList.filter((r) => !selectedRoles.includes(r.name));
  }, [rolesList, selectedRoles]);

  const handleAddRole = (roleName: string) => {
    setSelectedRoles((prev) => [...prev, roleName]);
  };

  const handleRemoveRole = (roleName: string) => {
    setSelectedRoles((prev) => prev.filter((r) => r !== roleName));
  };

  const handleSave = () => {
    updateRolesM.mutate(
      { user_id: user.id, roles: selectedRoles },
      { onSuccess: () => onClose() },
    );
  };

  const handleSavePermissions = () => {
    savePermissionsChanges({
      serverDirect,
      serverDenied,
      direct: directPermissionsState,
      denied: deniedPermissionsState,
      updateDirectM,
      updateDeniedM,
      onClose,
      onSynced: () => {
        setServerDirect(directPermissionsState);
        setServerDenied(deniedPermissionsState);
      },
    });
  };

  const handleUpdateStatus = (status: string) => {
    updateStatusM.mutate({ status });
  };

  const handleDeleteConfirm = () => {
    Modal.confirm({
      title: "Удалить сотрудника?",
      content: "Это действие необратимо.",
      okText: "Удалить",
      okType: "danger",
      cancelText: "Отмена",
      zIndex: 10005,
      onOk: () => {
        onDelete(user.id);
        onClose();
      },
    });
  };

  const {
    currentStatus,
    statusMeta,
    currentFullName,
    currentEmail,
    currentDepartment,
    currentPosition,
    formattedJoinedAt,
  } = resolveUserDetails(detailData, user);

  return {
    tab,
    setTab,
    isDataLoading,
    selectedRoles,
    availableRolesToAdd,
    handleAddRole,
    handleRemoveRole,
    relevantPermissions,
    paginatedAccessLevels,
    effectivePermissions,
    accessPage,
    setAccessPage,
    ACCESS_PAGE_SIZE: ACCESS_LEVELS_PAGE_SIZE,
    roleGrantedPermissions,
    directPermissionsState,
    deniedPermissionsState,
    handleToggleDirect,
    handleToggleDenied,
    handleResetToStandard,
    groupedPermissions,
    paginatedGroupEntries,
    permissionsPage,
    setPermissionsPage,
    PAGE_SIZE: PERMISSIONS_PAGE_SIZE,
    handleSave,
    handleSavePermissions,
    handleUpdateStatus,
    handleDeleteConfirm,
    updateRolesM,
    updateDirectM,
    updateDeniedM,
    currentStatus,
    statusMeta,
    currentFullName,
    currentEmail,
    currentDepartment,
    currentPosition,
    formattedJoinedAt,
  };
}
