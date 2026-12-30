import { ApiRoutes } from "@shared/api";
import { parseUrlPage, useCurrentUser, useGetQuery, useUrlState } from "@shared/lib";

const URL_DEFAULTS = { org: "" };
const SUPER_ADMIN_ROLE = "super_admin";

interface IOrganizationOption {
  id: number;
  name: string;
}

type TOrganizationsResponse = {
  data?: IOrganizationOption[] | { data?: IOrganizationOption[] };
};

/**
 * HR-ручки требуют organization_id у супер-админа: он выбирает организацию сам,
 * по умолчанию — свою. Остальным бэкенд подставляет её по токену.
 */
export const useHrOrganization = () => {
  const { user, hasRole, isLoading } = useCurrentUser();
  const isSuperAdmin = hasRole(SUPER_ADMIN_ROLE);
  const [urlState, setUrlState] = useUrlState(URL_DEFAULTS);

  const { data } = useGetQuery<undefined, TOrganizationsResponse>({
    url: isSuperAdmin ? ApiRoutes.GET_ORGANIZATIONS : undefined,
    useToken: true,
    options: { staleTime: 30 * 60 * 1000 },
  });
  const list = Array.isArray(data?.data) ? data.data : (data?.data?.data ?? []);

  const own = user as
    | { organization?: { id?: number; name?: string }; organization_id?: number }
    | undefined;
  const selected = urlState.org ? parseUrlPage(urlState.org) : undefined;
  const organizationId = isSuperAdmin
    ? (selected ?? own?.organization?.id ?? own?.organization_id ?? list[0]?.id)
    : undefined;

  return {
    isSuperAdmin,
    organizationId,
    /** Для тела запроса, где организацию нужно назвать явно. */
    savingOrganizationId: organizationId ?? own?.organization?.id ?? own?.organization_id,
    organizationName: isSuperAdmin
      ? list.find((item) => item.id === organizationId)?.name
      : own?.organization?.name,
    options: list.map((item) => ({ value: item.id, label: item.name })),
    setOrganizationId: (id: number) => setUrlState({ org: String(id) }),
    isUserLoading: isLoading,
    isReady: !isLoading && (!isSuperAdmin || organizationId !== undefined),
  };
};
