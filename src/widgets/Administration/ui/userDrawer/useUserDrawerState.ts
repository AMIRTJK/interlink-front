import * as React from "react";
import { useGetQuery, useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import type { ExtUser, PermModule } from "../../model";
import {
  buildPermModules,
  extractPermNames,
  applyEffectiveState,
} from "../../lib/adapters";

interface IUseUserDrawerStateProps {
  user: ExtUser;
  allPermNames: string[];
  addToast: (msg: string) => void;
}

const samePermList = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  return b.every((item) => setA.has(item));
};

const parseUserPerms = (userPermsData: unknown) => {
  const raw =
    (userPermsData as { data?: Record<string, unknown> } | undefined)?.data ||
    (userPermsData as Record<string, unknown> | undefined);
  if (!raw) return null;
  return {
    roles: extractPermNames(raw.roles),
    rolePerms: extractPermNames(raw.role_permissions),
    direct: extractPermNames(raw.direct_permissions),
    denied: extractPermNames(raw.denied_permissions),
  };
};

export function useUserDrawerState({
  user,
  allPermNames,
  addToast,
}: IUseUserDrawerStateProps) {
  const baseSkeleton = React.useMemo(
    () => buildPermModules(allPermNames, []),
    [allPermNames],
  );

  const userPermsUrl = ApiRoutes.GET_USER_PERMISSIONS.replace(":id", user.id);
  const { data: userPermsData, isLoading: isUserPermsLoading } = useGetQuery({
    url: userPermsUrl,
    useToken: true,
    options: { enabled: !!user.id, refetchOnWindowFocus: false, staleTime: 0 },
  });

  const parsed = React.useMemo(
    () => parseUserPerms(userPermsData),
    [userPermsData],
  );
  const resolvedRoles = parsed?.roles.length ? parsed.roles : user.roles;
  const rolePermNames = parsed?.rolePerms ?? [];

  const [perms, setPerms] = React.useState<PermModule[] | null>(() =>
    parsed
      ? applyEffectiveState(
          baseSkeleton,
          new Set(parsed.rolePerms),
          parsed.direct,
          parsed.denied,
        )
      : null,
  );
  const [staggerGen, setStaggerGen] = React.useState(0);
  const [serverDirect, setServerDirect] = React.useState<string[]>(
    () => parsed?.direct ?? [],
  );
  const [serverDenied, setServerDenied] = React.useState<string[]>(
    () => parsed?.denied ?? [],
  );
  const [prevUserPermsData, setPrevUserPermsData] =
    React.useState(userPermsData);

  if (prevUserPermsData !== userPermsData) {
    setPrevUserPermsData(userPermsData);
    if (parsed) {
      setServerDirect(parsed.direct);
      setServerDenied(parsed.denied);
      setPerms(
        applyEffectiveState(
          baseSkeleton,
          new Set(parsed.rolePerms),
          parsed.direct,
          parsed.denied,
        ),
      );
      setStaggerGen((g) => g + 1);
    }
  }

  const updateDirectM = useMutationQuery({
    url: () => ApiRoutes.UPDATE_USER_DIRECT_PERMISSIONS.replace(":id", user.id),
    method: "PUT",
    messages: { suppressSuccessToast: true, invalidate: [ApiRoutes.GET_USERS, userPermsUrl] },
  });
  const updateDeniedM = useMutationQuery({
    url: () => ApiRoutes.UPDATE_USER_DENIED_PERMISSIONS.replace(":id", user.id),
    method: "PUT",
    messages: { suppressSuccessToast: true, invalidate: [ApiRoutes.GET_USERS, userPermsUrl] },
  });

  const togglePerm = (mIdx: number, pIdx: number, spIdx: number) => {
    setPerms((prev) =>
      !prev
        ? prev
        : prev.map((m, mi) =>
            mi !== mIdx
              ? m
              : {
                  ...m,
                  perms: m.perms.map((p, pi) =>
                    pi !== pIdx
                      ? p
                      : {
                          ...p,
                          subperms: p.subperms
                            ? p.subperms.map((sp, si) =>
                                si !== spIdx ? sp : { ...sp, value: !sp.value },
                              )
                            : p.subperms,
                        },
                  ),
                },
          ),
    );
  };

  const handleSave = () => {
    if (!perms) return;

    const currentMap = new Map<string, boolean>();
    perms.forEach((m) =>
      m.perms.forEach((p) =>
        p.subperms?.forEach((sp) => {
          if (sp.name) currentMap.set(sp.name, sp.value);
        }),
      ),
    );

    const roleHasSet = new Set(rolePermNames);
    const nextDirect: string[] = [];
    const nextDenied: string[] = [];
    currentMap.forEach((wantsActive, permName) => {
      const roleHas = roleHasSet.has(permName);
      if (wantsActive && !roleHas) nextDirect.push(permName);
      else if (!wantsActive && roleHas) nextDenied.push(permName);
    });

    const directChanged = !samePermList(serverDirect, nextDirect);
    const deniedChanged = !samePermList(serverDenied, nextDenied);

    if (!directChanged && !deniedChanged) {
      addToast(`Изменений нет · ${user.fio}`);
      return;
    }

    const finish = () => {
      setServerDirect(nextDirect);
      setServerDenied(nextDenied);
      addToast(`Доступ обновлён · ${user.fio}`);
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

  const isLoading = isUserPermsLoading || !perms;

  return {
    perms,
    staggerGen,
    resolvedRoles,
    isLoading,
    updateDirectM,
    updateDeniedM,
    togglePerm,
    handleSave,
  };
}
