import type { IDepartmentShort } from "@entities/hr";
import type { TOrderChangeField } from "../model";

interface IApplyRule {
  fields: readonly TOrderChangeField[];
  /** Код статуса на сервере, который ставит приказ. */
  status?: string;
  /** Приказ издан уже на эту должность и подразделение: предлагаем их сразу. */
  isPrefilled?: boolean;
}

/** Какие виды приказов меняют карточку. Остальные её не касаются. */
export const APPLY_RULES: Partial<Record<string, IApplyRule>> = {
  hire: { fields: ["position", "department", "status"], status: "active", isPrefilled: true },
  transfer: { fields: ["position", "department"] },
  vacation: { fields: ["status"], status: "vacation" },
  "business-trip": { fields: ["status"], status: "business_trip" },
};

export const DISMISSAL_TYPE_ID = "dismissal";

export const FIELD_LABELS: Record<TOrderChangeField, string> = {
  position: "Должность",
  department: "Подразделение",
  status: "Статус",
};

export const POSITION_MAX = 255;
export const NOT_FILLED = "—";

/** Поля карточки, которые может поменять приказ. */
export interface ICardState {
  position: string;
  departments: IDepartmentShort[];
  status: string;
  organizationId: number | null;
}

/** Введённое в окне; `null` — поле не трогали. */
export interface IApplyDraft {
  position: string | null;
  departmentId: string | null;
  /** Какое из нескольких подразделений заменить. */
  replacedId: string | null;
}

export const EMPTY_DRAFT: IApplyDraft = { position: null, departmentId: null, replacedId: null };

export const APPLY_TEXTS = {
  staleOrder: "Приказ уже применили или отменили в другой вкладке. Карточка не изменена.",
  staleCard:
    "Карточку сотрудника только что изменили. Проверьте новые значения и подтвердите ещё раз.",
  cardError: "Не удалось перечитать карточку сотрудника. Ничего не изменено, попробуйте ещё раз.",
  updateError: "Не удалось изменить карточку сотрудника",
  notUpdated:
    "Сервер принял запрос, но карточка изменилась не полностью. Приказ не отмечен применённым: проверьте новые значения.",
  applied: "Приказ применён к карточке сотрудника",
  marked: "Приказ отмечен применённым",
};
