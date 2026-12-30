import { useState } from "react";
import type { IAdminUser } from "@entities/hr";
import { ApiRoutes } from "@shared/api";
import { useGetQuery } from "@shared/lib";
import { isSameCard, toCardState } from "./lib";
import { APPLY_TEXTS, type ICardState } from "./model";

const CARD_PARAMS = { with_departments: 1, with_roles: 1 };

/** Карточка сотрудника, прочитанная с сервера уже после открытия окна. */
export const useEmployeeCard = (employeeId: number) => {
  const [openedAt] = useState(() => Date.now());
  const { data, refetch, mainQuery } = useGetQuery<
    typeof CARD_PARAMS,
    { data?: IAdminUser | null }
  >({
    url: `${ApiRoutes.FETCH_USER_BY_ID}${employeeId}`,
    params: CARD_PARAMS,
    useToken: true,
    options: { staleTime: 0 },
  });

  const user = data?.data;
  const isFresh = mainQuery.dataUpdatedAt >= openedAt;
  const card = user?.id && isFresh ? toCardState(user) : null;

  /** Причина, по которой отправлять изменения нельзя; `null` — карточка та же, что в окне. */
  const checkCard = async (shown: ICardState): Promise<string | null> => {
    const result = await refetch();
    const latest = result.data?.data;
    if (result.isError || !latest?.id) return APPLY_TEXTS.cardError;
    return isSameCard(toCardState(latest), shown) ? null : APPLY_TEXTS.staleCard;
  };

  /** Сервер может ответить успехом и пропустить поле. Не прочитали карточку — верим ответу. */
  const isCardUpdated = async (target: ICardState): Promise<boolean> => {
    const result = await refetch();
    const latest = result.data?.data;
    if (result.isError || !latest?.id) return true;
    return isSameCard(toCardState(latest), target);
  };

  return { card, isLoading: !card && mainQuery.isFetching, refetch, checkCard, isCardUpdated };
};
