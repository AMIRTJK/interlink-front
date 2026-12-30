import type { IAdminUser, IDepartmentShort } from "@entities/hr";
import { statusMeta } from "../../Employees/model";
import type { ILocalOrder, IOrderChange, TOrderChangeField } from "../model";
import { APPLY_RULES, NOT_FILLED, type IApplyDraft, type ICardState } from "./model";

export interface IChangeRow extends IOrderChange {
  isChanged: boolean;
}

export const cleanText = (value?: string | null) => (value ?? "").trim().replace(/\s+/g, " ");

export const toCardState = (user: IAdminUser): ICardState => ({
  position: cleanText(user.position),
  departments: user.departments?.length
    ? user.departments
    : user.department?.id
      ? [user.department]
      : [],
  status: user.hr_status || user.status || "",
  organizationId: user.organization_id ?? user.organization?.id ?? null,
});

const hasSameDepartments = (a: IDepartmentShort[], b: IDepartmentShort[]) =>
  a.length === b.length && a.every(({ id }) => b.some((item) => item.id === id));

export const isSameCard = (a: ICardState, b: ICardState) =>
  a.position === b.position &&
  a.status === b.status &&
  a.organizationId === b.organizationId &&
  hasSameDepartments(a.departments, b.departments);

/** Сотрудник может числиться в нескольких подразделениях: меняем одно, остальные остаются. */
const replaceDepartment = (
  current: IDepartmentShort[],
  replacedId: number | undefined,
  next: IDepartmentShort | undefined,
) => {
  if (!next || next.id === replacedId) return current;
  if (current.length === 0) return [next];
  const isAlreadyThere = current.some(({ id }) => id === next.id);
  return current.flatMap((item) => {
    if (item.id !== replacedId) return [item];
    return isAlreadyThere ? [] : [next];
  });
};

/** Что показывают поля окна: введённое, иначе данные приказа о приёме, иначе карточка. */
export const resolveDraft = (
  order: ILocalOrder,
  card: ICardState,
  draft: IApplyDraft,
  options: IDepartmentShort[],
) => {
  const isPrefilled = Boolean(APPLY_RULES[order.typeId]?.isPrefilled);
  const replaced =
    card.departments.find(({ id }) => String(id) === draft.replacedId) ?? card.departments[0];
  const orderPosition = cleanText(order.position);
  const orderDepartment = cleanText(order.department);
  const isInOrderDepartment = card.departments.some(({ name }) => name === orderDepartment);
  const suggested =
    isPrefilled && !isInOrderDepartment
      ? options.find(({ name }) => cleanText(name) === orderDepartment)
      : undefined;
  const chosen = options.find(({ id }) => String(id) === draft.departmentId);
  return {
    position:
      draft.position ??
      ((isPrefilled && orderPosition !== NOT_FILLED && orderPosition) || card.position),
    replaced,
    department: chosen ?? suggested ?? replaced,
  };
};

type TResolvedDraft = ReturnType<typeof resolveDraft>;

export const getTargetCard = (
  order: ILocalOrder,
  card: ICardState,
  { position, replaced, department }: TResolvedDraft,
): ICardState => ({
  ...card,
  position: cleanText(position),
  departments: replaceDepartment(card.departments, replaced?.id, department),
  status: APPLY_RULES[order.typeId]?.status ?? card.status,
});

const toStatusLabel = (status: string) => statusMeta(status).label;
const toDepartmentNames = (departments: IDepartmentShort[]) =>
  departments.map(({ name }) => name).join(", ") || NOT_FILLED;

/** «Было → станет» по каждому полю, которое меняет этот вид приказа. */
export const buildRows = (
  fields: readonly TOrderChangeField[],
  card: ICardState,
  target: ICardState,
): IChangeRow[] => {
  const rows: Record<TOrderChangeField, IChangeRow> = {
    position: {
      field: "position",
      from: card.position || NOT_FILLED,
      to: target.position || NOT_FILLED,
      isChanged: card.position !== target.position,
    },
    department: {
      field: "department",
      from: toDepartmentNames(card.departments),
      to: toDepartmentNames(target.departments),
      isChanged: !hasSameDepartments(card.departments, target.departments),
    },
    status: {
      field: "status",
      from: toStatusLabel(card.status),
      to: toStatusLabel(target.status),
      isChanged: card.status !== target.status,
    },
  };
  return fields.map((field) => rows[field]);
};

/**
 * Только изменённые поля: полный набор из формы затёр бы чужие правки, а телефоны
 * не из Таджикистана форма ещё и обрезает.
 */
export const buildCardPayload = (rows: IChangeRow[], target: ICardState) => {
  const values: Record<TOrderChangeField, Record<string, unknown>> = {
    position: { position: target.position },
    department: { department_ids: target.departments.map(({ id }) => id) },
    status: { hr_status: target.status },
  };
  return Object.assign(
    {},
    ...rows.filter(({ isChanged }) => isChanged).map(({ field }) => values[field]),
  ) as Record<string, unknown>;
};
