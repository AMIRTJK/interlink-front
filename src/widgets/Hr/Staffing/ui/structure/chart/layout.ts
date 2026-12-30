import type { IUnit } from "../model";
import { STAFF_ROW_H, STAFF_VISIBLE_ROWS } from "../StaffList";

export const NODE_W = 248;
export const NODE_H = 128;
export const STAFF_PANEL_GAP = 14;
const STAFF_PANEL_HEADER_H = 32;
const GAP_X = 28;
const GAP_Y = 56;
const STACK_INDENT = 32;
const STACK_GAP = 18;
const PAD = 48;

export const getStaffPanelHeight = (count: number) =>
  STAFF_PANEL_HEADER_H + Math.min(count, STAFF_VISIBLE_ROWS) * STAFF_ROW_H + 8;

export interface IChartLayout {
  width: number;
  height: number;
  nodes: { unit: IUnit; x: number; y: number; height: number }[];
  edges: { id: string; d: string }[];
}

interface IBox {
  w: number;
  h: number;
  own: number;
  stacked: boolean;
  unit: IUnit;
  kids: IBox[];
}

/**
 * Дерево сверху вниз: подразделение стоит по центру над подчинёнными. Три и более
 * подчинённых без своих веток складываются столбиком, чтобы схема не растягивалась.
 */
export const layoutUnits = (
  roots: IUnit[],
  collapsed: ReadonlySet<string>,
  expandedStaff: ReadonlySet<string>,
): IChartLayout => {
  const measure = (unit: IUnit): IBox => {
    const kids = collapsed.has(unit.id) ? [] : unit.children.map(measure);
    const panel =
      expandedStaff.has(unit.id) && unit.people.length > 0
        ? STAFF_PANEL_GAP + getStaffPanelHeight(unit.people.length)
        : 0;
    const own = NODE_H + panel;
    const stacked = kids.length >= 3 && kids.every((kid) => kid.kids.length === 0);
    const base = { own, stacked, unit, kids };
    if (kids.length === 0) return { ...base, w: NODE_W, h: own };
    if (stacked) {
      const h = own + kids.reduce((total, kid) => total + kid.h + STACK_GAP, 0);
      return { ...base, w: NODE_W + STACK_INDENT, h };
    }
    const span = kids.reduce((total, kid) => total + kid.w, 0) + GAP_X * (kids.length - 1);
    return {
      ...base,
      w: Math.max(NODE_W, span),
      h: own + GAP_Y + Math.max(...kids.map((kid) => kid.h)),
    };
  };

  const nodes: IChartLayout["nodes"] = [];
  const edges: IChartLayout["edges"] = [];

  /** Возвращает левый край карточки: по нему родитель ведёт линию. */
  const place = (box: IBox, left: number, top: number): number => {
    const x = Math.round(box.stacked ? left : left + (box.w - NODE_W) / 2);
    nodes.push({ unit: box.unit, x, y: top, height: box.own });
    if (box.stacked) {
      const railX = x + STACK_INDENT / 2;
      let kidTop = top + box.own + STACK_GAP;
      box.kids.forEach((kid) => {
        place(kid, x + STACK_INDENT, kidTop);
        const midY = kidTop + NODE_H / 2;
        edges.push({
          id: kid.unit.id,
          d: `M ${railX} ${top + box.own} V ${midY - 10} Q ${railX} ${midY} ${railX + 10} ${midY} H ${x + STACK_INDENT}`,
        });
        kidTop += kid.h + STACK_GAP;
      });
      return x;
    }
    const span =
      box.kids.reduce((total, kid) => total + kid.w, 0) + GAP_X * (box.kids.length - 1);
    let cursor = left + (box.w - span) / 2;
    const fromX = x + NODE_W / 2;
    const fromY = top + box.own;
    const kidTop = fromY + GAP_Y;
    const midY = fromY + GAP_Y / 2;
    box.kids.forEach((kid) => {
      const toX = place(kid, cursor, kidTop) + NODE_W / 2;
      cursor += kid.w + GAP_X;
      const turn = Math.min(12, Math.abs(toX - fromX) / 2);
      const side = toX > fromX ? 1 : -1;
      edges.push({
        id: kid.unit.id,
        d:
          turn < 1
            ? `M ${fromX} ${fromY} V ${kidTop}`
            : `M ${fromX} ${fromY} V ${midY - turn} Q ${fromX} ${midY} ${fromX + side * turn} ${midY} H ${toX - side * turn} Q ${toX} ${midY} ${toX} ${midY + turn} V ${kidTop}`,
      });
    });
    return x;
  };

  let left = PAD;
  let tallest = NODE_H;
  roots.map(measure).forEach((box) => {
    place(box, left, PAD);
    left += box.w + GAP_X * 2;
    tallest = Math.max(tallest, box.h);
  });
  const width = roots.length > 0 ? left - GAP_X * 2 + PAD : PAD * 2 + NODE_W;
  return { width, height: tallest + PAD * 2, nodes, edges };
};
