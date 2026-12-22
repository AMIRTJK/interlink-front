import * as React from "react";
import { getRoleColor, getExtStatusCfg } from "../../theme/tokens";
import type { ExtUser, RoleCard, PermModule, ProfileTab, ExtUserStatus } from "../../model";
import { extractPermNames, unmapStatus, applyEffectiveState } from "../../lib/adapters";
import { ACCESS_LEVEL_ITEMS, clonePerms, EMPTY_PERMS } from "./userProfileModalModel";
import { samePermList, isPermsOverrideDirty, toggleSubperm, collectSubpermMap, computeNextPermLists } from "./userProfileModalLib";
import { useOutsideMouseDown } from "../../lib/useOutsideMouseDown";
import { useUserEffectivePerms } from "./useUserEffectivePerms";
import { useUserProfileMutations } from "./useUserProfileMutations";

export function useUserProfileModalState({
  user,
  roleCards,
  addToast,
  onRolesSaved,
}: {
  user: ExtUser;
  roleCards: RoleCard[];
  addToast: (msg: string) => void;
  onRolesSaved?: () => void;
}) {
  const { userPermsUrl, userPermsData, isUserPermsLoading, effectivePerms } =
    useUserEffectivePerms(user.id);

  const rawUserPerms = (userPermsData?.data || userPermsData) as
    | { direct_permissions?: unknown; denied_permissions?: unknown; roles?: unknown }
    | undefined;
  const initialServerRoles = rawUserPerms ? extractPermNames(rawUserPerms.roles) : [];
  const initialRoles = initialServerRoles.length ? initialServerRoles : user.roles;

  const [activeTab, setActiveTab] = React.useState<ProfileTab>("profile");
  const [localRoles, setLocalRoles] = React.useState<string[]>(initialRoles);
  const [selectedPermRole, setSelectedPermRole] = React.useState<string>(initialRoles[0] ?? "");
  const [permStaggerGen, setPermStaggerGen] = React.useState(0);
  const [resetConfirmRole, setResetConfirmRole] = React.useState<string | null>(null);
  const [actionDropdownOpen, setActionDropdownOpen] = React.useState(false);
  const [localStatus, setLocalStatus] = React.useState<ExtUserStatus>(user.status);
  const [overrides, setOverrides] = React.useState<Record<string, PermModule[]>>({});
  const [serverDirect, setServerDirect] = React.useState<string[]>(() =>
    rawUserPerms ? extractPermNames(rawUserPerms.direct_permissions) : [],
  );
  const [serverDenied, setServerDenied] = React.useState<string[]>(() =>
    rawUserPerms ? extractPermNames(rawUserPerms.denied_permissions) : [],
  );
  const [permsInitialized, setPermsInitialized] = React.useState(Boolean(rawUserPerms));
  // Роли берём из ответа один раз: последующие перечитывания прав не должны
  // затирать роли, которые пользователь уже поменял в модалке.
  const [rolesInitialized, setRolesInitialized] = React.useState(Boolean(rawUserPerms));
  const [prevUserPermsData, setPrevUserPermsData] = React.useState(userPermsData);
  const actionDropdownRef = React.useRef<HTMLDivElement>(null);

  useOutsideMouseDown(actionDropdownRef, () => setActionDropdownOpen(false));

  if (prevUserPermsData !== userPermsData) {
    setPrevUserPermsData(userPermsData);
    if (rawUserPerms) {
      setServerDirect(extractPermNames(rawUserPerms.direct_permissions));
      setServerDenied(extractPermNames(rawUserPerms.denied_permissions));
      if (!rolesInitialized) {
        setRolesInitialized(true);
        const roles = extractPermNames(rawUserPerms.roles);
        const [firstRole] = roles;
        if (firstRole !== undefined) {
          setLocalRoles(roles);
          setSelectedPermRole(firstRole);
        }
      }
      setPermsInitialized(true);
    }
  }

  const [firstLocalRole] = localRoles;
  if (firstLocalRole !== undefined && !localRoles.includes(selectedPermRole)) {
    setSelectedPermRole(firstLocalRole);
    setPermStaggerGen((g) => g + 1);
  }

  const unionRolePermissionNames = React.useMemo(() => {
    const set = new Set<string>();
    localRoles.forEach((roleName) => {
      const card = roleCards.find((c) => c.name === roleName);
      card?.permissionNames.forEach((p) => set.add(p));
    });
    return set;
  }, [localRoles, roleCards]);

  const { setUserRolesM, updateDirectM, updateDeniedM, updateStatusM } =
    useUserProfileMutations(user.id, userPermsUrl);

  const statusCfg = getExtStatusCfg(localStatus);
  const primaryRole = localRoles[0] ?? user.roles[0] ?? "";
  const roleCfg = getRoleColor(primaryRole);
  const selectedRoleCard = roleCards.find((c) => c.name === selectedPermRole);
  const defaultPermsForRole: PermModule[] = selectedRoleCard?.perms ?? EMPTY_PERMS;

  const savedEffectivePerms = React.useMemo(
    () =>
      applyEffectiveState(
        defaultPermsForRole,
        unionRolePermissionNames,
        serverDirect,
        serverDenied,
      ),
    [defaultPermsForRole, unionRolePermissionNames, serverDirect, serverDenied],
  );

  const currentOverridePerms: PermModule[] =
    overrides[selectedPermRole] ?? savedEffectivePerms;

  const isDirty = React.useMemo(
    () => isPermsOverrideDirty(overrides[selectedPermRole], savedEffectivePerms),
    [overrides, selectedPermRole, savedEffectivePerms],
  );

  const isSubpermCustomized = (
    mIdx: number,
    pIdx: number,
    spIdx: number,
  ): boolean => {
    const ov =
      overrides[selectedPermRole] ??
      (permsInitialized && selectedRoleCard ? savedEffectivePerms : undefined);
    if (!ov) return false;
    const oSp = ov?.[mIdx]?.perms?.[pIdx]?.subperms?.[spIdx];
    const dSp = defaultPermsForRole?.[mIdx]?.perms?.[pIdx]?.subperms?.[spIdx];
    return !!oSp && !!dSp && oSp.value !== dSp.value;
  };

  const handleToggleOverride = (mIdx: number, pIdx: number, spIdx: number) => {
    const base = overrides[selectedPermRole] ?? clonePerms(savedEffectivePerms);
    const updated = toggleSubperm(base, mIdx, pIdx, spIdx);
    setOverrides((prev) => ({ ...prev, [selectedPermRole]: updated }));
  };

  const handleOverrideReset = (roleName: string) => {
    setOverrides((prev) => {
      const n = { ...prev };
      delete n[roleName];
      return n;
    });
  };

  const handleSaveOverrides = () => {
    if (!selectedRoleCard || updateDirectM.isPending || updateDeniedM.isPending) {
      return;
    }

    const roleBaseMap = collectSubpermMap(defaultPermsForRole);
    const currentMap = collectSubpermMap(currentOverridePerms);
    const { nextDirect, nextDenied } = computeNextPermLists(
      roleBaseMap,
      currentMap,
      serverDirect,
      serverDenied,
    );

    const directChanged = !samePermList(serverDirect, nextDirect);
    const deniedChanged = !samePermList(serverDenied, nextDenied);

    if (!directChanged && !deniedChanged) {
      handleOverrideReset(selectedPermRole);
      return;
    }

    const finish = () => {
      setServerDirect(nextDirect);
      setServerDenied(nextDenied);
      handleOverrideReset(selectedPermRole);
      addToast(`Доступ обновлён · ${user.fio} · роль ${selectedPermRole}`);
    };

    if (directChanged && deniedChanged) {
      updateDirectM.mutate(
        { permissions: nextDirect },
        {
          onSuccess: () => {
            updateDeniedM.mutate({ permissions: nextDenied }, { onSuccess: finish });
          },
        },
      );
    } else if (directChanged) {
      updateDirectM.mutate({ permissions: nextDirect }, { onSuccess: finish });
    } else {
      updateDeniedM.mutate({ permissions: nextDenied }, { onSuccess: finish });
    }
  };

  const handleSaveRoles = () => {
    setUserRolesM.mutate(
      { user_id: Number(user.id), roles: localRoles },
      {
        onSuccess: () => {
          addToast(`Роли обновлены · ${user.fio}`);
          onRolesSaved?.();
        },
      },
    );
  };

  const accessItems = ACCESS_LEVEL_ITEMS.map((it) => ({
    label: it.label,
    enabled: effectivePerms.has(it.perm),
  }));

  const handleStatusSelect = (status: ExtUserStatus) => {
    setActionDropdownOpen(false);
    updateStatusM.mutate(
      { status: unmapStatus(status) },
      {
        onSuccess: () => {
          setLocalStatus(status);
          addToast(`Статус обновлён: ${status}`);
        },
      },
    );
  };

  return {
    activeTab,
    setActiveTab,
    localRoles,
    setLocalRoles,
    selectedPermRole,
    setSelectedPermRole,
    permStaggerGen,
    setPermStaggerGen,
    resetConfirmRole,
    setResetConfirmRole,
    actionDropdownOpen,
    setActionDropdownOpen,
    localStatus,
    permsInitialized,
    isUserPermsLoading,
    actionDropdownRef,
    statusCfg,
    roleCfg,
    currentOverridePerms,
    isDirty,
    isSubpermCustomized,
    handleToggleOverride,
    handleOverrideReset,
    handleSaveOverrides,
    handleSaveRoles,
    handleStatusSelect,
    accessItems,
    setUserRolesM,
    updateDirectM,
    updateDeniedM,
  };
}
