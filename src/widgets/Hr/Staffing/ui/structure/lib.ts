import { UNIT_KIND_LABELS, type IUnit, type IUnitMatch } from "./model";

/** Пусто, пока людей не больше, чем ставок. */
export const getOverstaffText = ({ staff, planned }: IUnit) =>
  staff > planned ? `Сотрудников больше, чем штатных единиц: ${staff} из ${planned}` : "";

export const flattenUnits = (units: IUnit[]): IUnit[] =>
  units.flatMap((unit) => [unit, ...flattenUnits(unit.children)]);

/** Строки, которые сейчас на экране: без свёрнутых веток и лишнего для поиска. */
export const getVisibleRows = (
  units: IUnit[],
  collapsed: ReadonlySet<string>,
  visible: ReadonlySet<string> | null,
): IUnit[] =>
  units
    .filter((unit) => !visible || visible.has(unit.id))
    .flatMap((unit) => [
      unit,
      ...(collapsed.has(unit.id) ? [] : getVisibleRows(unit.children, collapsed, visible)),
    ]);

const getAncestorIds = (byId: ReadonlyMap<string, IUnit>, id: string): string[] => {
  const parentId = byId.get(id)?.parentId;
  return parentId ? [parentId, ...getAncestorIds(byId, parentId)] : [];
};

const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");

export const matchUnits = (all: IUnit[], search: string, kind: string): IUnitMatch | null => {
  const query = normalize(search);
  if (!query && !kind) return null;
  const byId = new Map(all.map((unit) => [unit.id, unit]));
  const matches = new Set(
    all
      .filter(
        (unit) =>
          (!kind || unit.kind === kind) &&
          (!query ||
            [unit.name, unit.headName, UNIT_KIND_LABELS[unit.kind]].some((text) =>
              normalize(text).includes(query),
            )),
      )
      .map((unit) => unit.id),
  );
  const visible = new Set([...matches].flatMap((id) => [id, ...getAncestorIds(byId, id)]));
  return { matches, visible };
};

/** Поиск раскрывает ветки, ведущие к совпадению, не забывая, что было свёрнуто. */
export const openMatchedBranches = (
  collapsed: ReadonlySet<string>,
  all: IUnit[],
  match: IUnitMatch | null,
): ReadonlySet<string> => {
  if (!match) return collapsed;
  const byId = new Map(all.map((unit) => [unit.id, unit]));
  const opened = new Set([...match.matches].flatMap((id) => getAncestorIds(byId, id)));
  return new Set([...collapsed].filter((id) => !opened.has(id)));
};

export const toggleId = (ids: ReadonlySet<string>, id: string): ReadonlySet<string> => {
  const next = new Set(ids);
  if (!next.delete(id)) next.add(id);
  return next;
};
