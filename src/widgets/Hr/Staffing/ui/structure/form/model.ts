import type { IStaffingPosition } from "../../../model";
import type { IUnit, TUnitKind } from "../model";

/** Поля карточки элемента. Имя вручную, штатные единицы и заметку API не хранит. */
export interface IUnitDraft {
  kind: TUnitKind;
  name: string;
  code: string;
  shortName: string;
  orgType: string;
  /** id элемента структуры, а не записи на бэкенде. */
  parentId: string | null;
  headId: number | null;
  headName: string;
  planned: string;
  note: string;
}

export interface IPositionDraft {
  name: string;
  parentId: string | null;
  /** Организация должности, если по отделу её не определить. */
  orgId: number | null;
  slots: string;
  salary: string;
}

export interface IFieldError<TField extends string = string> {
  field: TField;
  message: string;
}

export const getFieldError = <TField extends string>(
  error: IFieldError<TField> | null,
  field: TField,
) => (error?.field === field ? error : null);

export type TUnitError = IFieldError<"name" | "code" | "planned">;
export type TPositionError = IFieldError<"name" | "parentId" | "orgId" | "slots" | "salary">;

export type TUnitDialog =
  | { mode: "create"; kind: TUnitKind; parentId: string | null }
  | { mode: "newPosition"; unitId: string; orgId?: number }
  | { mode: "position"; unitId: string; position: IStaffingPosition };

export const getOrgUnitId = (orgId: number) => `org-${orgId}`;

export const getDeptUnitId = (deptId: number, orgId?: number | null) =>
  orgId ? `org-${orgId}-dept-${deptId}` : `dept-${deptId}`;

const isOrgKind = (kind: TUnitKind) => kind === "organization" || kind === "subsidiary";

export const getUnitDraft = (unit: IUnit): IUnitDraft => ({
  kind: unit.kind,
  name: unit.name,
  code: unit.dept?.code ?? "",
  shortName: unit.dept ? "" : (unit.org?.shortName ?? ""),
  orgType: unit.dept ? "" : (unit.org?.type ?? ""),
  parentId: unit.parentId,
  headId: unit.headId,
  headName: "",
  planned: String(unit.dept?.positions.reduce((total, { slots }) => total + slots, 0) ?? 0),
  note: "",
});

const getBranchIds = (unit: IUnit): string[] => [unit.id, ...unit.children.flatMap(getBranchIds)];

/** Себе и своей ветке элемент подчинить нельзя. */
export const getParentOptions = (all: IUnit[], self: IUnit): IUnit[] => {
  const branch = new Set(getBranchIds(self));
  return all.filter(
    (unit) => !branch.has(unit.id) && (!self.dept || unit.dept?.id !== self.dept.id),
  );
};

/** API меняет только признак головной организации, превратить отдел в другой тип нельзя. */
const isKindSaved = (unit: IUnit, kind: TUnitKind) =>
  kind === unit.kind || (!unit.dept && isOrgKind(kind));

/**
 * Организация подчиняется только организации, а отделу организацию задают должности:
 * перенести его в другую нельзя.
 */
const isParentSaved = (unit: IUnit, parentId: string | null, parent?: IUnit) => {
  if (parentId === unit.parentId) return true;
  if (!unit.dept) return !parent?.dept;
  return unit.org ? parent?.org?.id === unit.org.id : !parent || !!parent.dept;
};

/** Делит заполненное на то, что примет API, и названия полей, которых в нём нет. */
export const splitUnitDraft = (unit: IUnit, draft: IUnitDraft, parent?: IUnit) => {
  const original = getUnitDraft(unit);
  const hasKind = isKindSaved(unit, draft.kind);
  const hasParent = isParentSaved(unit, draft.parentId, parent);
  const saved: IUnitDraft = {
    ...original,
    kind: hasKind ? draft.kind : original.kind,
    name: draft.name,
    code: draft.code,
    shortName: draft.shortName,
    orgType: draft.orgType,
    parentId: hasParent ? draft.parentId : original.parentId,
    headId: draft.headId,
  };
  const unsaved = [
    { label: "тип", isLost: !hasKind },
    { label: "подчинённость", isLost: !hasParent },
    { label: "имя руководителя вручную", isLost: !draft.headId && !!draft.headName.trim() },
    { label: "штатные единицы", isLost: Number(draft.planned) !== Number(original.planned) },
    { label: "заметка", isLost: !!draft.note.trim() },
  ];
  return {
    saved,
    unsaved: unsaved.filter((field) => field.isLost).map((field) => field.label),
    hasChanges: isDraftChanged(original, saved),
  };
};

export const isDraftChanged = (original: IUnitDraft, draft: IUnitDraft) =>
  (Object.keys(original) as (keyof IUnitDraft)[]).some((key) => original[key] !== draft[key]);

export const getUnitError = (unit: IUnit, draft: IUnitDraft): TUnitError | null => {
  if (!draft.name.trim()) return { field: "name", message: "Введите название" };
  if (unit.dept && !draft.code.trim()) return { field: "code", message: "Введите код отдела" };
  const planned = Number(draft.planned);
  if (!Number.isInteger(planned) || planned < 0) {
    return { field: "planned", message: "Целое число от 0" };
  }
  return null;
};

export const getPositionError = (draft: IPositionDraft, parent?: IUnit): TPositionError | null => {
  if (!draft.name.trim()) return { field: "name", message: "Введите название" };
  if (!parent) return { field: "parentId", message: "Обязательное поле" };
  if (!parent.org && !draft.orgId) return { field: "orgId", message: "Обязательное поле" };
  const slots = Number(draft.slots);
  if (!Number.isInteger(slots) || slots < 1) {
    return { field: "slots", message: "Целое число от 1" };
  }
  if (Number(draft.salary) < 0) return { field: "salary", message: "Число от 0" };
  return null;
};
