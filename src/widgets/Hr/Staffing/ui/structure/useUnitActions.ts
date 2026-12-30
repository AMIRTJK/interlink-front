import { toast } from "@shared/lib";
import { showNotReady } from "../../lib";
import { ORG_TYPES } from "../../model";
import type { TStaffing } from "../../useStaffing";
import {
  buildDepartmentCode,
  CREATE_KINDS,
  getUnsavedFields,
  isOrgCreateKind,
  type ICreateDraft,
} from "./form/createModel";
import { splitUnitDraft, type IPositionDraft, type IUnitDraft } from "./form/model";
import { UNIT_KIND_LABELS, type IUnit } from "./model";

interface IParams {
  state: TStaffing["state"];
  methods: TStaffing["methods"];
  units: IUnit[];
}

const showUnsaved = (fields: string[]) => {
  if (fields.length > 0) toast.info(`В API нет, не сохранится: ${fields.join(", ")}`);
};

/** Прямо под организацией родительского отдела нет. */
const getParentDeptId = (units: IUnit[], unitId: string | null) =>
  units.find((unit) => unit.id === unitId)?.dept?.id ?? null;

/** Организация подчиняется только организации. */
const getParentOrgId = (units: IUnit[], unitId: string | null) => {
  const parent = units.find((unit) => unit.id === unitId);
  return parent && !parent.dept ? (parent.org?.id ?? null) : null;
};

/** Переводит действия с элементом структуры в запросы организаций, отделов и должностей. */
export const useUnitActions = ({ state, methods, units }: IParams) => {
  const openCreate = (parent?: IUnit) =>
    state.setDialog({
      mode: "create",
      kind: parent ? CREATE_KINDS[parent.kind].child : "organization",
      parentId: parent?.id ?? null,
    });

  const saveUnit = (unit: IUnit, raw: IUnitDraft) => {
    const {
      saved: draft,
      unsaved,
      hasChanges,
    } = splitUnitDraft(
      unit,
      raw,
      units.find((item) => item.id === raw.parentId),
    );
    showUnsaved(unsaved);
    if (!hasChanges) return;
    if (unit.dept) {
      methods.handleUpdateDept(unit.dept.id, {
        name: draft.name,
        code: draft.code,
        // Родитель может быть вне этой организации: не меняли — возвращаем как был.
        parent_id:
          draft.parentId === unit.parentId
            ? unit.dept.parentDeptId
            : getParentDeptId(units, draft.parentId),
        curator_user_id: draft.headId,
      });
    } else if (unit.org) {
      methods.handleUpdateOrg(
        unit.org.id,
        draft.name,
        draft.shortName,
        draft.orgType,
        draft.kind === "organization",
        draft.headId,
        // Родителя могло не быть в ответе: не меняли — не трогаем.
        draft.parentId === unit.parentId ? undefined : getParentOrgId(units, draft.parentId),
      );
    }
  };

  const submitCreate = (draft: ICreateDraft) => {
    const { isPerson } = CREATE_KINDS[draft.kind];
    if (isPerson) {
      showNotReady(UNIT_KIND_LABELS[draft.kind]);
      return;
    }
    const name = draft.name.trim();
    const parent = units.find((unit) => unit.id === draft.parentId);
    const unsaved = getUnsavedFields(draft, parent);
    showUnsaved(unsaved);

    if (isOrgCreateKind(draft.kind)) {
      // Аббревиатуры и вида в окне нет: их можно уточнить в карточке организации.
      methods.handleAddOrg(
        name,
        name,
        ORG_TYPES[0],
        draft.kind === "organization",
        draft.headId,
        getParentOrgId(units, draft.parentId),
      );
      return;
    }
    const usedCodes = new Set(units.flatMap((unit) => (unit.dept ? [unit.dept.code] : [])));
    methods.handleAddDept(
      {
        name,
        code: buildDepartmentCode(name, usedCodes),
        parent_id: parent?.dept?.id ?? null,
        curator_user_id: draft.headId,
      },
      parent?.org?.id,
    );
  };

  const createPosition = (draft: IPositionDraft) => {
    const parent = units.find((unit) => unit.id === draft.parentId);
    const orgId = parent?.org?.id ?? draft.orgId;
    if (!parent?.dept || !orgId) return;
    const slots = Number(draft.slots);
    methods.handleAddPosition(orgId, parent.dept.id, {
      name: draft.name,
      slots,
      occupied: 0,
      vacant: slots,
      salary: Number(draft.salary),
      assignedEmployees: [],
    });
  };

  const submitDialog = (draft: IPositionDraft) => {
    const { dialog } = state;
    if (!dialog || dialog.mode === "create") return;
    if (dialog.mode === "newPosition") {
      createPosition(draft);
      return;
    }
    const unit = units.find((item) => item.id === dialog.unitId);
    if (!unit?.org || !unit.dept) return;
    methods.handleUpdatePosition(
      unit.org.id,
      unit.dept.id,
      dialog.position.id,
      { name: draft.name, slots: Number(draft.slots), salary: Number(draft.salary) },
      () => state.setDialog(null),
    );
  };

  const deleteUnit = (unit: IUnit) => {
    if (unit.dept) return methods.handleDeleteDept(unit.dept.id);
    return unit.org ? methods.handleDeleteOrg(unit.org.id) : Promise.resolve();
  };

  /** Отдел общий для организаций, а в дереве он урезан до одной: считаем по исходной структуре. */
  const countPositions = (unit: IUnit) => {
    const { departments = [], sub_organizations: orgs = [] } = state.structure ?? {};
    const source = unit.dept
      ? departments.find((dept) => dept.id === unit.dept?.id)
      : orgs.find((org) => org.id === unit.org?.id);
    return source?.positions?.length ?? 0;
  };

  const moveUnit = (unit: IUnit, step: -1 | 1) => {
    if (unit.dept) {
      showNotReady("Порядок отделов");
      return;
    }
    const orgIds = units.flatMap((item) =>
      !item.dept && item.org && item.parentId === unit.parentId ? [item.org.id] : [],
    );
    const from = orgIds.findIndex((id) => id === unit.org?.id);
    const neighbour = orgIds[from + step];
    if (from < 0 || neighbour === undefined || !unit.org) {
      toast.info(step < 0 ? "Организация уже первая" : "Организация уже последняя");
      return;
    }
    orgIds[from + step] = unit.org.id;
    orgIds[from] = neighbour;
    void methods.handleReorderOrgs(orgIds);
  };

  return { openCreate, moveUnit, saveUnit, submitCreate, submitDialog, deleteUnit, countPositions };
};
