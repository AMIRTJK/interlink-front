import { useState } from "react";
import dayjs from "dayjs";
import type { IBlank } from "../../Settings/blanks/model";
import { createId } from "../../Settings/common";
import type { IOrderType } from "../catalog";

/** Год набирают по цифре, и поле даты успевает отдать «0002-01-01». */
export const ORDER_DATE_MIN = "1990-01-01";
export const ORDER_DATE_MAX = "2100-12-31";

export interface IOrderDraft {
  typeId: string;
  /** `null` — название не правили, оно берётся из вида приказа. */
  customTitle: string | null;
  /** `YYYY-MM-DD`; пусто — дата не введена. */
  orderDate: string;
  blankId: string | null;
  basis: string;
  employeeIds: number[];
}

/** Введённое в окне и ключ повтора, по которому хранилище узнаёт уже созданные приказы. */
export const useOrderDraft = (types: readonly IOrderType[], blanks: IBlank[]) => {
  const [initial] = useState<IOrderDraft>(() => ({
    typeId: types[0]?.id ?? "",
    customTitle: null,
    orderDate: dayjs().format("YYYY-MM-DD"),
    blankId: blanks.find(({ kind, isActive }) => kind === "letterhead" && isActive)?.id ?? null,
    basis: "",
    employeeIds: [],
  }));
  const [draft, setDraft] = useState(initial);
  const [batchId, setBatchId] = useState(createId);
  const [hasFailed, setHasFailed] = useState(false);

  const change = (patch: Partial<IOrderDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    if (!hasFailed) return;
    // С прежним ключом хранилище могло бы вернуть приказы без этой правки.
    setBatchId(createId());
    setHasFailed(false);
  };

  const type = types.find(({ id }) => id === draft.typeId);
  const { orderDate } = draft;
  return {
    draft,
    change,
    type,
    title: draft.customTitle ?? type?.title ?? "",
    batchId,
    markFailed: () => setHasFailed(true),
    isDateValid: orderDate >= ORDER_DATE_MIN && orderDate <= ORDER_DATE_MAX,
    /** Есть что терять при закрытии; вид приказа восстановить одним нажатием. */
    isDirty:
      draft.employeeIds.length > 0 ||
      draft.customTitle !== null ||
      draft.basis.trim() !== "" ||
      orderDate !== initial.orderDate ||
      draft.blankId !== initial.blankId,
  };
};
