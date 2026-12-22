import { useState, useMemo } from "react";
import { Shield, Loader2 } from "lucide-react";
import { SetRoleDTO } from "@entities/hr";
import { ApiRoutes } from "@shared/api";
import { useDebouncedCallback, useGetQuery, useMutationQuery } from "@shared/lib";
import { If } from "@shared/ui";
import { SingleSelect } from "./setRoles/SingleSelect";
import { SetRolesMultiSelect } from "./setRoles/SetRolesMultiSelect";
import type { IOption } from "./setRoles/setRolesModel";

export const SetUserRole = () => {
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedUserOption, setSelectedUserOption] = useState<IOption | null>(
    null,
  );
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [errors, setErrors] = useState({ user: false, roles: false });
  const [userSearch, setUserSearch] = useState("");

  const handleUserSearch = useDebouncedCallback((q: unknown) => {
    setUserSearch(String(q ?? "").trim());
  }, 300);

  const { mutate, isPending, isAllowed } = useMutationQuery<SetRoleDTO>({
    url: ApiRoutes.SET_USER_ROLES,
    method: "POST",
    messages: {
      success: "Роли обновлены",
      invalidate: [ApiRoutes.GET_USERS],
    },
    preload: true,
    preloadConditional: ["roles.update"],
  });

  const userParams = useMemo(
    () => ({
      ...(userSearch ? { search: userSearch } : {}),
      per_page: 50,
    }),
    [userSearch],
  );

  const { data: usersData, isFetching: usersLoading } = useGetQuery({
    url: ApiRoutes.GET_USERS,
    params: userParams,
    useToken: true,
    options: { keepPreviousData: true },
  });
  const { data: rolesData } = useGetQuery({
    url: ApiRoutes.GET_ROLES,
    useToken: true,
  });

  const userOptions: IOption[] = useMemo(() => {
    const arr =
      (usersData as any)?.data?.data ?? (usersData as any)?.data ?? [];
    if (!Array.isArray(arr)) return [];
    const mapped = arr.map((u: any) => {
      const label =
        u.full_name ??
        [u.last_name, u.first_name].filter(Boolean).join(" ");
      const parts = String(label).trim().split(/\s+/).filter(Boolean);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
          : (parts[0]?.slice(0, 2) || "").toUpperCase();
      return {
        value: String(u.id),
        label,
        photo: u.photo_url || u.photo_path || u.avatar || u.photo || null,
        initials,
      };
    });
    return mapped;
  }, [usersData]);

  const roleOptions: IOption[] = useMemo(() => {
    const raw = (rolesData as any)?.data;
    const arr = Array.isArray(raw) ? raw : (raw?.data ?? []);
    return Array.isArray(arr)
      ? arr.map((r: any) => ({ value: r.name, label: r.name }))
      : [];
  }, [rolesData]);

  const handleSubmit = () => {
    const newErrors = {
      user: !selectedUserId,
      roles: selectedRoles.length === 0,
    };
    setErrors(newErrors);
    if (newErrors.user || newErrors.roles) return;
    mutate({ user_id: Number(selectedUserId), roles: selectedRoles });
  };

  return (
    <div className="w-full bg-white dark:bg-th-base rounded-2xl border border-slate-100 dark:border-th-raised shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-100 dark:border-th-raised flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-th-accent-50 flex items-center justify-center dark:bg-th-accent-900/35">
          <Shield className="w-5 h-5 text-th-accent-600 dark:text-th-accent-400" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Назначить роли
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Управление ролями пользователей
          </p>
        </div>
      </div>
      <div className="p-6 space-y-5">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Пользователь
          </label>
          <SingleSelect
            options={userOptions}
            value={selectedUserId}
            selectedOption={selectedUserOption}
            onChange={(v) => {
              setSelectedUserId(v);
              const found = userOptions.find((o) => o.value === v);
              if (found) setSelectedUserOption(found);
              else if (!v) setSelectedUserOption(null);
              setErrors((p) => ({ ...p, user: false }));
            }}
            onSearch={handleUserSearch}
            isLoading={usersLoading}
            placeholder="Выберите пользователя"
            showAvatar
          />
          <If is={errors.user}>
            <p className="text-xs text-red-500 mt-1">Выберите пользователя</p>
          </If>
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Роли</label>
          <SetRolesMultiSelect
            options={roleOptions}
            value={selectedRoles}
            onChange={(v) => {
              setSelectedRoles(v);
              setErrors((p) => ({ ...p, roles: false }));
            }}
            placeholder="Выберите роли"
          />
          <If is={errors.roles}>
            <p className="text-xs text-red-500 mt-1">
              Выберите хотя бы одну роль
            </p>
          </If>
        </div>
        <button
          type="button"
          disabled={!isAllowed || isPending}
          onClick={handleSubmit}
          className="w-full py-2.5 rounded-xl bg-th-accent-600 text-white text-sm font-semibold shadow-md shadow-th-accent-900/30 hover:bg-th-accent-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
        >
          <If is={isPending}>
            <Loader2 className="w-4 h-4 animate-spin" />
          </If>
          Обновить доступ
        </button>
      </div>
    </div>
  );
};
