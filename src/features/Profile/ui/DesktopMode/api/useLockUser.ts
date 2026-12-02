import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import type { IUser } from "@entities/login";

interface IMeEnvelope {
  data?: IUser & { user?: IUser };
}

/**
 * Профиль для экрана блокировки. Берём из auth/me: остальные ручки
 * заблокированному сеансу отвечают 423.
 */
export const useLockUser = (isEnabled: boolean): IUser | null => {
  const { data } = useGetQuery<undefined, IMeEnvelope>({
    url: ApiRoutes.AUTH_ME,
    useToken: true,
    options: { enabled: isEnabled },
  });
  return data?.data?.user ?? data?.data ?? null;
};
