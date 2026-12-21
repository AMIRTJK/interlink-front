import { useMemo } from "react";
import { ApiRoutes } from "@shared/api";
import { useGetQuery } from "./useGetQuery";
import { tokenControl } from "../tokenControl";

/** Минимальная форма auth/me, нужная для прав доступа (полный профиль см. entities/login IUser) */
export interface ICurrentUserPermissions {
  id: number;
  full_name?: string;
  roles: string[];
  direct_permissions?: string[];
  denied_permissions?: string[];
  permissions: string[];
}

interface IParsedCurrentUser {
  user: ICurrentUserPermissions | undefined;
  roles: string[];
  permissions: string[];
  directPermissions: string[];
  deniedPermissions: string[];
}

const EMPTY_CURRENT_USER: IParsedCurrentUser = {
  user: undefined,
  roles: [],
  permissions: [],
  directPermissions: [],
  deniedPermissions: [],
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const extractStringArray = (value: unknown): string[] | undefined =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : undefined;

// auth/me отдаёт пользователя вложенным (`data.data.user`), а права могут
// лежать как внутри пользователя, так и рядом с ним. Читаем оба уровня:
// иначе permissions остаются пустыми и <Can> прячет весь интерфейс.
const parseCurrentUser = (raw: unknown): IParsedCurrentUser => {
  if (!isRecord(raw)) return EMPTY_CURRENT_USER;

  const envelope = isRecord(raw.data) ? raw.data : raw;
  const candidate = isRecord(envelope.user) ? envelope.user : envelope;
  const hasUserShape =
    isRecord(envelope.user) ||
    typeof candidate.id === "number" ||
    typeof candidate.full_name === "string";
  const user = hasUserShape
    ? (candidate as unknown as ICurrentUserPermissions)
    : undefined;

  return {
    user,
    roles:
      extractStringArray(candidate.roles) ??
      extractStringArray(envelope.roles) ??
      [],
    permissions:
      extractStringArray(candidate.permissions) ??
      extractStringArray(envelope.permissions) ??
      [],
    directPermissions:
      extractStringArray(candidate.direct_permissions) ??
      extractStringArray(envelope.direct_permissions) ??
      [],
    deniedPermissions:
      extractStringArray(candidate.denied_permissions) ??
      extractStringArray(envelope.denied_permissions) ??
      [],
  };
};

/**
 * Текущий пользователь + его effective-права (auth/me).
 * permissions в ответе backend уже посчитан как role_permissions + direct_permissions - denied_permissions.
 */
export const useCurrentUser = () => {
  const token = tokenControl.get();

  const { data, isLoading, isError, refetch } = useGetQuery<
    undefined,
    unknown
  >({
    url: ApiRoutes.AUTH_ME,
    useToken: true,
    options: {
      enabled: !!token,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  });

  const { user, roles, permissions, directPermissions, deniedPermissions } =
    useMemo(() => parseCurrentUser(data), [data]);

  const hasPermission = useMemo(
    () => (permission: string) => permissions.includes(permission),
    [permissions],
  );
  const hasAnyPermission = useMemo(
    () => (perms: string[]) => perms.some((p) => permissions.includes(p)),
    [permissions],
  );
  const hasAllPermissions = useMemo(
    () => (perms: string[]) => perms.every((p) => permissions.includes(p)),
    [permissions],
  );
  const hasRole = useMemo(
    () => (role: string) => roles.includes(role),
    [roles],
  );

  return {
    user,
    roles,
    permissions,
    directPermissions,
    deniedPermissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    isLoading: !!token && isLoading,
    isError,
    refetch,
  };
};
