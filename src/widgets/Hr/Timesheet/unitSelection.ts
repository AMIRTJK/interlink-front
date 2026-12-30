import { getUnitSheetId } from "./lib";
import type { ITimesheetRow } from "./model";

interface IDepartmentNode {
  id: number;
  name: string;
  parent_id: number | null;
}

export interface IUnitOption {
  id: string;
  name: string;
  depth: number;
  staff: number;
  /** Все подразделения выше и ниже по дереву. */
  parents: string[];
  descendants: string[];
}

/** Подразделения, в ветке которых есть сотрудники, в порядке дерева. */
export const getUnitOptions = (
  departments: readonly IDepartmentNode[],
  rows: readonly ITimesheetRow[],
): IUnitOption[] => {
  const ids = new Set(departments.map((dept) => dept.id));
  const seen = new Set<number>();

  const visit = (dept: IDepartmentNode, parents: string[]): IUnitOption[] => {
    if (seen.has(dept.id)) return [];
    seen.add(dept.id);
    const id = getUnitSheetId(dept.id);
    const below = departments
      .filter((child) => child.parent_id === dept.id)
      .flatMap((child) => visit(child, [...parents, id]));
    const own = rows.filter((row) => row.sheetId === id).length;
    const staff = below
      .filter((unit) => unit.parents.length === parents.length + 1)
      .reduce((total, unit) => total + unit.staff, own);
    if (staff === 0) return [];
    return [
      {
        id,
        name: dept.name,
        depth: parents.length,
        staff,
        parents,
        descendants: below.map((unit) => unit.id),
      },
      ...below,
    ];
  };

  return departments
    .filter((dept) => dept.parent_id === null || !ids.has(dept.parent_id))
    .flatMap((dept) => visit(dept, []));
};

/** По умолчанию табель ведёт верхнее подразделение каждой ветки. */
export const getDefaultUnits = (options: readonly IUnitOption[]) =>
  options.filter((option) => option.depth === 0).map((option) => option.id);

/** Сотрудник входит в один табель, поэтому выбор снимает отметку с верхних и нижних. */
export const toggleUnit = (selected: readonly string[], option: IUnitOption) => {
  if (selected.includes(option.id)) return selected.filter((id) => id !== option.id);
  const related = new Set([...option.parents, ...option.descendants]);
  return [...selected.filter((id) => !related.has(id)), option.id];
};

export const getUncoveredRows = (
  options: readonly IUnitOption[],
  rows: readonly ITimesheetRow[],
  selected: readonly string[],
) => {
  const covered = new Set(
    options
      .filter((option) => selected.includes(option.id))
      .flatMap((option) => [option.id, ...option.descendants]),
  );
  return rows.filter((row) => !covered.has(row.sheetId));
};
