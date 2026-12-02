import axios from "axios";
import { _axios, ApiRoutes, type CustomAxiosRequestConfig } from "@shared/api";
import { queryClient, setLocallyLocked } from "@shared/lib";
import type { ILoginRequest, ILoginResponse, IUser } from "@entities/login";
import type { TUnlockResult } from "../lockModel";
import { resolveUnlockFailure } from "../lib/unlockFailure";
import { ME_QUERY_KEY } from "./sessionLockApi";

// Временный способ, пока на сервере нет auth/lock: флаг в браузере, а пароль
// проверяется повторным входом. Выданный при этом токен отбрасываем.

interface IMeEnvelope {
  data?: IUser & { user?: IUser };
}

interface ILoginEnvelope {
  success?: boolean;
  data?: ILoginResponse;
}

const UNAUTHORIZED_STATUS = 401;

export const lockLocally = () => setLocallyLocked(true);

export const unlockLocally = async (password: string): Promise<TUnlockResult> => {
  try {
    const me = await queryClient.fetchQuery<IMeEnvelope>({
      queryKey: ME_QUERY_KEY,
      queryFn: async () => (await _axios.get<IMeEnvelope>(ApiRoutes.AUTH_ME)).data,
      staleTime: Infinity,
    });
    const phone = (me?.data?.user ?? me?.data)?.phone;
    if (!phone) return { status: "failed" };

    const body: ILoginRequest = { phone, password };
    const { data } = await _axios.post<ILoginEnvelope>(ApiRoutes.LOGIN, body, {
      skipAuth: true,
    } as CustomAxiosRequestConfig);
    // При включённой MFA вместо токена приходит challenge — пароль уже принят.
    const isAccepted = data?.data?.token || data?.data?.mfa_required;
    if (data?.success === false || !isAccepted) return { status: "invalid" };
    setLocallyLocked(false);
    return { status: "ok" };
  } catch (error) {
    const response = axios.isAxiosError(error) ? error.response : undefined;
    // Сам error в консоль не пишем: в его config лежит тело запроса с паролем.
    console.error("Проверка пароля не удалась, статус:", response?.status ?? "нет ответа");
    if (response?.status === UNAUTHORIZED_STATUS) return { status: "invalid" };
    return resolveUnlockFailure(
      response?.status,
      response?.data,
      response?.headers?.["retry-after"],
    );
  }
};
