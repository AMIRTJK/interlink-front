import type { IStaffingDepartment, ISubOrganization } from "../../model";
import { getDeptUnitId, getOrgUnitId } from "./form/model";
import type { IUnit } from "./model";

const NO_NAME = "—";

const groupByParent = <T extends { id: number }>(
  items: T[],
  getParentId: (item: T) => number | null,
) => {
  const ids = new Set(items.map((item) => item.id));
  const groups = new Map<number | null, T[]>();
  items.forEach((item) => {
    const parentId = getParentId(item);
    const key = parentId !== null && ids.has(parentId) ? parentId : null;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  });
  return groups;
};

const sum = (units: IUnit[], key: "staff" | "planned") =>
  units.reduce((total, unit) => total + unit[key], 0);

const countDescendants = (children: IUnit[]) =>
  children.reduce((total, child) => total + child.descendants + 1, 0);

const buildDepartments = (
  departments: IStaffingDepartment[],
  photos: ReadonlyMap<number, string>,
  parent: { id: string | null; name: string; depth: number },
  org?: ISubOrganization,
): IUnit[] => {
  const groups = groupByParent(departments, (dept) => dept.parentDeptId);

  const build = (dept: IStaffingDepartment, above: typeof parent, isRoot: boolean): IUnit => {
    const id = getDeptUnitId(dept.id, org?.id);
    const children = (groups.get(dept.id) ?? []).map((child) =>
      build(child, { id, name: dept.name, depth: above.depth + 1 }, false),
    );
    return {
      id,
      kind: isRoot ? "department" : "sector",
      name: dept.name,
      parentId: above.id,
      parentName: above.name,
      headId: dept.curatorId,
      headName: dept.curatorName === NO_NAME ? "" : dept.curatorName,
      headPhoto: photos.get(dept.curatorId ?? 0) ?? "",
      staff: dept.positions.reduce((t, p) => t + p.occupied, 0) + sum(children, "staff"),
      planned: dept.positions.reduce((t, p) => t + p.slots, 0) + sum(children, "planned"),
      descendants: countDescendants(children),
      people: dept.positions.flatMap((position) =>
        position.assignedEmployees.map(({ id: userId, name, photo }) => ({
          id: userId,
          name,
          photo,
          position: position.name,
        })),
      ),
      depth: above.depth,
      children,
      org,
      dept,
    };
  };

  return (groups.get(null) ?? []).map((dept) => build(dept, parent, true));
};

/** Отделы без должностей, которые подчинены уже показанным: их место известно. */
const withEmptyDescendants = (
  departments: IStaffingDepartment[],
  empty: IStaffingDepartment[],
): IStaffingDepartment[] => {
  const ids = new Set(departments.map((dept) => dept.id));
  const added = empty.filter(
    (dept) => !ids.has(dept.id) && dept.parentDeptId !== null && ids.has(dept.parentDeptId),
  );
  return added.length > 0 ? withEmptyDescendants([...departments, ...added], empty) : departments;
};

/**
 * Дерево подчинения: организации, под ними отделы и подотделы. Отдел без должностей
 * к организации по данным не привязан, поэтому стоит на верхнем уровне.
 */
export const buildUnits = (
  organizations: ISubOrganization[],
  emptyDepartments: IStaffingDepartment[],
  photos: ReadonlyMap<number, string>,
): IUnit[] => {
  const orgGroups = groupByParent(organizations, (org) => org.parentOrgId);
  const placedDepartments = new Set<number>();

  const buildOrg = (
    org: ISubOrganization,
    parent: { id: string | null; name: string },
    depth: number,
  ): IUnit => {
    const id = getOrgUnitId(org.id);
    const departments = withEmptyDescendants(org.departments, emptyDepartments);
    departments.forEach((dept) => placedDepartments.add(dept.id));
    const children = [
      ...buildDepartments(departments, photos, { id, name: org.name, depth: depth + 1 }, org),
      ...(orgGroups.get(org.id) ?? []).map((child) =>
        buildOrg(child, { id, name: org.name }, depth + 1),
      ),
    ];
    return {
      id,
      kind: org.isMain ? "organization" : "subsidiary",
      name: org.name,
      parentId: parent.id,
      parentName: parent.name,
      headId: org.curatorId,
      headName: org.curatorName === NO_NAME ? "" : org.curatorName,
      headPhoto: photos.get(org.curatorId ?? 0) ?? "",
      staff: sum(children, "staff"),
      planned: sum(children, "planned"),
      descendants: countDescendants(children),
      people: [],
      depth,
      children,
      org,
    };
  };

  const roots = (orgGroups.get(null) ?? []).map((org) => buildOrg(org, { id: null, name: "" }, 0));
  const unplaced = emptyDepartments.filter((dept) => !placedDepartments.has(dept.id));
  return [...roots, ...buildDepartments(unplaced, photos, { id: null, name: "", depth: 0 })];
};
