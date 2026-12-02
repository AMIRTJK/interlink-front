import axios from "axios";
import { _axios, ApiRoutes } from "@shared/api";
import { dispatchSession, queryClient, toast } from "@shared/lib";
import { LOCK_FAILED_TEXT, type TUnlockResult } from "../lockModel";
import { resolveUnlockFailure } from "../lib/unlockFailure";

// Прямой _axios вместо useMutationQuery: мутация оставляет свои переменные в
// кэше react-query (а это пароль) и сама показывает тосты.

interface ILockEnvelope {
  data?: { is_locked?: boolean };
}

/** Ключ совпадает с useCurrentUser: проверка сеанса и права — один запрос. */
export const ME_QUERY_KEY = [ApiRoutes.AUTH_ME, undefined, true];

let isLocking = false;

export const lockSession = async () => {
  if (isLocking) return;
  isLocking = true;
  try {
    const { data } = await _axios.post<ILockEnvelope>(ApiRoutes.AUTH_LOCK);
    if (data?.data?.is_locked !== true) throw new Error("Сервер не подтвердил блокировку");
    dispatchSession({ type: "lock" });
  } catch (error) {
    console.error("Не удалось заблокировать сеанс", error);
    toast.error(LOCK_FAILED_TEXT);
  } finally {
    isLocking = false;
  }
};

export const unlockSession = async (password: string): Promise<TUnlockResult> => {
  try {
    const { data } = await _axios.post<ILockEnvelope>(ApiRoutes.AUTH_UNLOCK, { password });
    if (data?.data?.is_locked !== false) return { status: "failed" };
    dispatchSession({ type: "unlock" });
    return { status: "ok" };
  } catch (error) {
    const response = axios.isAxiosError(error) ? error.response : undefined;
    // Сам error в консоль не пишем: в его config лежит тело запроса с паролем.
    console.error("Разблокировка отклонена, статус:", response?.status ?? "нет ответа");
    return resolveUnlockFailure(
      response?.status,
      response?.data,
      response?.headers?.["retry-after"],
    );
  }
};

/** Спрашивает у сервера состояние сеанса; применяет его http-интерцептор. */
export const checkSession = async () => {
  dispatchSession({ type: "checkStarted" });
  try {
    await queryClient.fetchQuery({
      queryKey: ME_QUERY_KEY,
      queryFn: async () => (await _axios.get<unknown>(ApiRoutes.AUTH_ME)).data,
      staleTime: 0,
    });
  } catch (error) {
    console.error("Не удалось проверить сеанс", error);
  }
  // Успешный ответ к этому моменту уже сменил статус; иначе проверка не удалась.
  dispatchSession({ type: "checkFailed" });
};
