import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ApiRoutes } from "@shared/api";
import { buildFormData, tokenControl, useMutationQuery } from "@shared/lib";
import { toast } from "@shared/lib/toast";
import { getSheetKeys } from "../../Documents/api/keys";
import { useOrderMutations } from "../api";
import type { ILocalOrder, IOrderChange } from "../model";
import { ORDERS_KEY_ROOT } from "../ordersStore";
import { ordersRepository } from "../storage";
import { APPLY_TEXTS } from "./model";

export interface IApplyPlan {
  /** Только изменённые поля карточки. */
  payload: Record<string, unknown>;
  changes: IOrderChange[];
  /** Причина, по которой карточку менять нельзя, или `null`. */
  checkCard: () => Promise<string | null>;
  /** Карточка на сервере стала такой, как в окне. */
  isCardUpdated: () => Promise<boolean>;
}

/** Приказ могли применить или отменить в соседней вкладке уже после открытия окна. */
const findOrderProblem = async (id: string): Promise<string | null> => {
  try {
    const stored = await ordersRepository.get(id);
    if (stored?.status === "signed" && !stored.application) return null;
    return APPLY_TEXTS.staleOrder;
  } catch (error) {
    return error instanceof Error ? error.message : APPLY_TEXTS.cardError;
  }
};

/**
 * Сначала меняется карточка на сервере, потом ставится отметка в приказе. Состояние
 * живёт в блоке, а не в окне: закрытое окно не должно терять незаписанную отметку.
 */
export const useApplyOrder = ({ id, employeeId }: ILocalOrder) => {
  const queryClient = useQueryClient();
  const { markApplied } = useOrderMutations();
  const [isBusy, setIsBusy] = useState(false);
  /** Карточка уже изменена, а отметка в приказе не записалась. */
  const [unmarked, setUnmarked] = useState<IOrderChange[] | null>(null);

  const isSelf = String(employeeId) === String(tokenControl.getUserId());
  const { mutateAsync: updateCard } = useMutationQuery<FormData>({
    url: ApiRoutes.UPDATE_USER.replace(":id", String(employeeId)),
    method: "POST",
    messages: {
      suppressSuccessToast: true,
      error: APPLY_TEXTS.updateError,
      invalidate: [
        ApiRoutes.GET_USERS,
        `${ApiRoutes.FETCH_USER_BY_ID}${employeeId}`,
        ...(isSelf ? [ApiRoutes.AUTH_ME] : []),
      ],
    },
  });

  const saveMark = async (changes: IOrderChange[], successText: string) => {
    const isSaved = await markApplied(id, changes).then(
      () => true,
      () => false,
    );
    if (isSaved) {
      setUnmarked(null);
      toast.success(successText);
    }
    return isSaved;
  };

  const changeCard = async ({ payload, changes, checkCard, isCardUpdated }: IApplyPlan) => {
    const orderProblem = await findOrderProblem(id);
    if (orderProblem) {
      toast.error(orderProblem);
      void queryClient.invalidateQueries({ queryKey: getSheetKeys(ORDERS_KEY_ROOT).record(id) });
      return false;
    }
    const cardProblem = await checkCard();
    if (cardProblem) {
      toast.error(cardProblem);
      return false;
    }
    // PHP не разбирает multipart в настоящем PUT, поэтому POST с `_method`, как в форме.
    const isUpdated = await updateCard(buildFormData({ ...payload, _method: "PUT" })).then(
      () => true,
      () => false,
    );
    if (!isUpdated) return false;
    if (!(await isCardUpdated())) {
      toast.error(APPLY_TEXTS.notUpdated);
      return false;
    }
    setUnmarked(changes);
    await saveMark(changes, APPLY_TEXTS.applied);
    return true;
  };

  const runBusy = async (action: () => Promise<boolean>) => {
    if (isBusy) return false;
    setIsBusy(true);
    const isDone = await action().catch(() => {
      toast.error(APPLY_TEXTS.updateError);
      return false;
    });
    setIsBusy(false);
    return isDone;
  };

  return {
    isBusy,
    unmarked,
    /** `true` — карточка изменена, даже если отметку в приказе записать не удалось. */
    apply: (plan: IApplyPlan) => runBusy(() => changeCard(plan)),
    /** Только отметка: карточка уже такая, как в приказе. */
    mark: (changes: IOrderChange[]) => runBusy(() => saveMark(changes, APPLY_TEXTS.marked)),
  };
};
